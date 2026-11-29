import React from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { usePlayFilters } from '../../hooks/usePlayFilters';

interface NotEnoughItemsProps {
  /** e.g. "questions", "terms", "statements" */
  what: string;
  onExit(): void;
}

/** Shown when the chosen subject/topic/type has too few items for a game. */
export const NotEnoughItems: React.FC<NotEnoughItemsProps> = ({ what, onExit }) => {
  const { topic, setFilters } = usePlayFilters();
  return (
    <Card className="p-8 text-center max-w-md mx-auto">
      <p className="font-semibold text-slate-800 dark:text-slate-100">
        {topic ? `Not enough ${what} in this topic for this game yet.` : `No ${what} match these filters.`}
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        {topic ? 'Try the whole subject, or pick another topic.' : 'Pick another subject or question type on the Play page.'}
      </p>
      <div className="mt-5 flex justify-center gap-3 flex-wrap">
        {topic && <Button variant="accent" onClick={() => setFilters({ topic: null })}>Play the whole subject</Button>}
        <Button variant="secondary" onClick={onExit}>Back to Play</Button>
      </div>
    </Card>
  );
};
export default NotEnoughItems;
