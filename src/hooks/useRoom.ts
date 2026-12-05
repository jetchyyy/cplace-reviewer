import { useCallback, useEffect, useRef, useState } from 'react';
import { wsPath, type ClientMsg, type RoomView, type ServerMsg } from '../shared/multiplayer';

export type RoomStatus = 'connecting' | 'open' | 'reconnecting' | 'closed';

export interface RoomConnection {
  status: RoomStatus;
  view: RoomView | null;
  /** Your player id. */
  you: string | null;
  /** Last rejected action (clears after a few seconds). */
  error: string | null;
  /** Set when the room refused or closed us for good (full, started, kicked, gone). */
  fatal: string | null;
  send(msg: ClientMsg): void;
  /** Milliseconds left until a server deadline, corrected for this device's clock. */
  msLeft(deadline: number | null): number;
}

const PING_MS = 25_000;

/** Live connection to /play/live/:code. Reconnects on its own (mobile data drops) until the room ends it. */
export function useRoom(code: string | null): RoomConnection {
  const [status, setStatus] = useState<RoomStatus>('connecting');
  const [view, setView] = useState<RoomView | null>(null);
  const [you, setYou] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (!code) return;
    let stopped = false;
    let attempt = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;
    let gotFatal = false;

    const connect = () => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}${wsPath(code)}`);
      wsRef.current = ws;
      ws.onopen = () => {
        attempt = 0;
        setStatus('open');
        ping = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send('ping'), PING_MS);
      };
      ws.onmessage = (e) => {
        if (e.data === 'pong') return;
        let msg: ServerMsg;
        try {
          msg = JSON.parse(String(e.data));
        } catch {
          return;
        }
        if (msg.t === 'state') {
          offsetRef.current = msg.view.now - Date.now();
          setView(msg.view);
          setYou(msg.you);
        } else if (msg.fatal) {
          gotFatal = true;
          setFatal(msg.message);
        } else {
          setError(msg.message);
        }
      };
      ws.onclose = (e) => {
        clearInterval(ping);
        if (stopped) return;
        // 4001 refused, 4002 removed, 4003 room closed, 1000 left on purpose.
        if (gotFatal || e.code === 1000 || (e.code >= 4001 && e.code <= 4003)) {
          if (e.code === 4003 && !gotFatal) setFatal('This room has closed.');
          setStatus('closed');
          return;
        }
        setStatus('reconnecting');
        attempt += 1;
        if (attempt > 8) {
          setFatal("Couldn't reach the room. Check your connection.");
          setStatus('closed');
          return;
        }
        retry = setTimeout(connect, Math.min(8000, 500 * 2 ** attempt));
      };
    };

    setStatus('connecting');
    setView(null);
    setFatal(null);
    connect();
    const onOnline = () => {
      if (wsRef.current?.readyState === WebSocket.CLOSED && !gotFatal) {
        clearTimeout(retry);
        connect();
      }
    };
    window.addEventListener('online', onOnline);
    return () => {
      stopped = true;
      clearTimeout(retry);
      clearInterval(ping);
      window.removeEventListener('online', onOnline);
      wsRef.current?.close(1000, 'unmount');
    };
  }, [code]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(t);
  }, [error]);

  const send = useCallback((msg: ClientMsg) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
    else setError('Reconnecting… try again in a moment.');
  }, []);

  const msLeft = useCallback((deadline: number | null) => (deadline === null ? 0 : Math.max(0, deadline - (Date.now() + offsetRef.current))), []);

  return { status, view, you, error, fatal, send, msLeft };
}
