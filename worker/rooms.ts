/**
 * Live rooms. Each room is one GameRoom Durable Object (named by its 6-character code) holding
 * the players' WebSockets, the answer key and the timers; the rules live in src/shared/mpRoom.ts.
 * Public rooms that are still in their lobby are listed by the single RoomDirectory object.
 *
 * Uses the WebSocket Hibernation API, so an idle room costs nothing between messages.
 */
import { DurableObject } from 'cloudflare:workers';
import { createRoom, handle, join, leave, RoomError, settle, tick, toView, type RoomState } from '../src/shared/mpRoom';
import { MAX_PLAYERS, type ClientMsg, type PublicRoomSummary, type RoomKind, type RoomSettings, type RoomVisibility, type ServerMsg } from '../src/shared/multiplayer';

export interface RoomsEnv {
  ROOMS: DurableObjectNamespace<GameRoom>;
  ROOM_DIRECTORY: DurableObjectNamespace<RoomDirectory>;
}

interface Attachment {
  id: string;
  name: string;
}

/** Rooms nobody is connected to are wiped after this long. */
const EMPTY_TTL_MS = 10 * 60_000;
/** Finished or abandoned rooms are wiped after this long even with someone still connected. */
const MAX_AGE_MS = 6 * 60 * 60_000;
const MAX_MESSAGE = 64_000;

export class GameRoom extends DurableObject<RoomsEnv> {
  private room: RoomState | null | undefined;
  /** Last listing sent to the directory, so unchanged rooms don't call it on every answer. */
  private listing: string | undefined;

  constructor(ctx: DurableObjectState, env: RoomsEnv) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  /** Called once by the Worker when the code is handed out. False if the code is taken. */
  async init(o: { code: string; kind: RoomKind; visibility: RoomVisibility; hostId: string; hostName: string; settings: RoomSettings }): Promise<boolean> {
    if (await this.load()) return false;
    const now = Date.now();
    this.room = createRoom({ ...o, now });
    await this.save();
    await this.ctx.storage.setAlarm(now + EMPTY_TTL_MS);
    return true;
  }

  /** WebSocket upgrade, already authenticated by the Worker (X-Mp-User / X-Mp-Name). */
  async fetch(request: Request): Promise<Response> {
    const id = request.headers.get('X-Mp-User') ?? '';
    const name = request.headers.get('X-Mp-Name') ?? 'Player';
    const room = await this.load();
    if (!room) return new Response('Room not found', { status: 404 });

    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [id]);
    server.serializeAttachment({ id, name } satisfies Attachment);

    try {
      this.room = join(room, id, name);
      await this.commit();
    } catch (e) {
      server.send(JSON.stringify({ t: 'error', message: e instanceof RoomError ? e.message : 'Could not join.', fatal: true } satisfies ServerMsg));
      server.close(4001, 'join refused');
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const me = ws.deserializeAttachment() as Attachment | null;
    const room = await this.load();
    if (!me || !room) return;
    let msg: ClientMsg;
    try {
      if (typeof raw !== 'string' || raw.length > MAX_MESSAGE) throw new RoomError('Message too large.');
      msg = JSON.parse(raw) as ClientMsg;
      if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') throw new RoomError('Bad message.');
    } catch {
      return this.sendError(ws, 'Bad message.');
    }
    try {
      this.room = handle(room, me.id, msg, Date.now(), this.connected(), Math.random);
      if (msg.t === 'leave') ws.close(1000, 'left');
      await this.commit();
    } catch (e) {
      if (e instanceof RoomError) return this.sendError(ws, e.message);
      throw e;
    }
  }

  async webSocketClose(ws: WebSocket) {
    await this.dropped(ws);
  }

  async webSocketError(ws: WebSocket) {
    await this.dropped(ws);
  }

  async alarm() {
    const room = await this.load();
    if (!room) return;
    const now = Date.now();
    const connected = this.connected();
    if (connected.size === 0 && now - (await this.lastSeen()) >= EMPTY_TTL_MS) return this.wipe();
    if (now - room.createdAt >= MAX_AGE_MS) return this.wipe();
    this.room = tick(room, now, connected, Math.random);
    await this.commit();
  }

  // -------------------------------------------------------------------------

  private async dropped(ws: WebSocket) {
    const me = ws.deserializeAttachment() as Attachment | null;
    const room = await this.load();
    if (!me || !room) return;
    const connected = this.connected(ws);
    if (connected.size === 0) await this.ctx.storage.put('lastSeen', Date.now());
    // In the lobby, players are whoever is connected; in a game they keep their seat.
    this.room = connected.has(me.id) ? room : settle(leave(room, me.id), Date.now(), connected);
    if (this.room.players.length === 0) return this.wipe();
    await this.commit(ws);
  }

  private async load(): Promise<RoomState | null> {
    if (this.room === undefined) this.room = (await this.ctx.storage.get<RoomState>('room')) ?? null;
    return this.room;
  }

  private async save() {
    if (this.room) await this.ctx.storage.put('room', this.room);
  }

  private async lastSeen(): Promise<number> {
    return (await this.ctx.storage.get<number>('lastSeen')) ?? 0;
  }

  /** Player ids with at least one open socket (optionally ignoring one that is closing). */
  private connected(except?: WebSocket): Set<string> {
    const ids = new Set<string>();
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState > 1) continue;
      const a = ws.deserializeAttachment() as Attachment | null;
      if (a) ids.add(a.id);
    }
    return ids;
  }

  /** Saves, broadcasts, re-arms the timer and updates the public list. */
  private async commit(except?: WebSocket) {
    const room = this.room;
    if (!room) return;
    await this.save();
    const now = Date.now();
    const connected = this.connected(except);
    const view = toView(room, connected, now);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      const a = ws.deserializeAttachment() as Attachment | null;
      if (!a) continue;
      if (!room.players.some((p) => p.id === a.id)) {
        // Kicked or left: tell them and close.
        this.trySend(ws, { t: 'error', message: 'You are no longer in this room.', fatal: true });
        ws.close(4002, 'removed');
        continue;
      }
      this.trySend(ws, { t: 'state', view, you: a.id });
    }
    const next = room.deadline ?? now + EMPTY_TTL_MS;
    await this.ctx.storage.setAlarm(Math.min(next, now + EMPTY_TTL_MS));
    await this.publish(room);
  }

  private async publish(room: RoomState) {
    const listed = room.visibility === 'public' && room.phase === 'lobby' && room.players.length > 0 && room.players.length < MAX_PLAYERS[room.kind];
    const host = room.players.find((p) => p.id === room.hostId) ?? room.players[0];
    const summary: PublicRoomSummary | null = listed
      ? { code: room.code, kind: room.kind, hostName: host.name, label: room.settings.label, players: room.players.length, maxPlayers: MAX_PLAYERS[room.kind], createdAt: room.createdAt }
      : null;
    const key = JSON.stringify(summary);
    if (key === this.listing || (this.listing === undefined && room.visibility === 'private')) return;
    this.listing = key;
    const dir = this.env.ROOM_DIRECTORY.get(this.env.ROOM_DIRECTORY.idFromName('global'));
    await (summary ? dir.upsert(summary) : dir.remove(room.code));
  }

  private async wipe() {
    const code = this.room?.code;
    for (const ws of this.ctx.getWebSockets()) ws.close(4003, 'room closed');
    this.room = null;
    await this.ctx.storage.deleteAll();
    if (code) await this.env.ROOM_DIRECTORY.get(this.env.ROOM_DIRECTORY.idFromName('global')).remove(code);
  }

  private trySend(ws: WebSocket, msg: ServerMsg) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // socket already closing
    }
  }

  private sendError(ws: WebSocket, message: string) {
    this.trySend(ws, { t: 'error', message });
  }
}

/** Public rooms waiting for players. One instance ("global"); entries expire if not refreshed. */
export class RoomDirectory extends DurableObject<RoomsEnv> {
  private static readonly TTL_MS = 2 * 60 * 60_000;

  async upsert(room: PublicRoomSummary) {
    await this.ctx.storage.put(`r:${room.code}`, { room, at: Date.now() });
  }

  async remove(code: string) {
    await this.ctx.storage.delete(`r:${code}`);
  }

  async list(kind?: RoomKind): Promise<PublicRoomSummary[]> {
    const now = Date.now();
    const all = await this.ctx.storage.list<{ room: PublicRoomSummary; at: number }>({ prefix: 'r:' });
    const stale: string[] = [];
    const rooms: PublicRoomSummary[] = [];
    for (const [key, v] of all) {
      if (now - v.at > RoomDirectory.TTL_MS) stale.push(key);
      else if (!kind || v.room.kind === kind) rooms.push(v.room);
    }
    if (stale.length) await this.ctx.storage.delete(stale);
    return rooms.sort((a, b) => b.createdAt - a.createdAt).slice(0, 50);
  }
}
