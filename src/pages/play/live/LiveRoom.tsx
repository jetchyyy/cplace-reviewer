import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { InlineLoader } from '../../../components/common/Loader';
import { useRoom } from '../../../hooks/useRoom';
import { ROOM_CODE_RE } from '../../../shared/multiplayer';
import { QuizRoom } from './QuizRoom';
import { SnlRoom } from './SnlRoom';

/** /play/live/:code: connects to the room and shows the right game. */
export const LiveRoom: React.FC = () => {
  const navigate = useNavigate();
  const raw = (useParams().code ?? '').toUpperCase();
  const code = ROOM_CODE_RE.test(raw) ? raw : null;
  const conn = useRoom(code);
  const exit = () => navigate('/play/live');

  const problem = !code ? 'That room code doesn’t look right.' : conn.fatal;
  if (problem) {
    return (
      <PageWrapper>
        <Card className="p-6 max-w-md mx-auto text-center space-y-4">
          <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Can’t open this room</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{problem}</p>
          <Button variant="accent" onClick={exit}>Back to Play Live</Button>
        </Card>
      </PageWrapper>
    );
  }

  const { view, you } = conn;
  if (!view || !you) {
    return (
      <PageWrapper>
        <InlineLoader label={conn.status === 'reconnecting' ? 'Reconnecting' : 'Joining room'} />
      </PageWrapper>
    );
  }

  // The game components send { t: 'leave' } themselves before calling onExit.
  return view.kind === 'snl' ? <SnlRoom conn={conn} view={view} you={you} onExit={exit} /> : <QuizRoom conn={conn} view={view} you={you} onExit={exit} />;
};
export default LiveRoom;
