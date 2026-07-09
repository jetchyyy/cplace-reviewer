import React, { useState } from 'react';
import { Bookmark, RotateCw, Check, X } from 'lucide-react';
import { Flashcard as FlashcardType } from '../../types';
import { Card } from '../common/Card';

interface FlashcardProps {
  card: FlashcardType;
  isBookmarked: boolean;
  onBookmarkToggle: () => void;
  onSwipeRight?: () => void; // Got it right
  onSwipeLeft?: () => void;  // Need to review
}

export const Flashcard: React.FC<FlashcardProps> = ({
  card,
  isBookmarked,
  onBookmarkToggle,
  onSwipeRight,
  onSwipeLeft,
}) => {
  const [flipped, setFlipped] = useState(false);

  const handleCardClick = () => {
    setFlipped(!flipped);
  };

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBookmarkToggle();
  };

  return (
    <div className="w-full max-w-md h-80 mx-auto select-none" style={{ perspective: '1000px' }}>
      {/* Outer Animator Div */}
      <div
        onClick={handleCardClick}
        className="relative w-full h-full cursor-pointer transition-transform duration-500 rounded-2xl shadow-sm"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* FRONT SIDE */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
              {card.subjectCode} &bull; {card.topic}
            </span>
            <button
              onClick={handleBookmarkClick}
              className="p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
            </button>
          </div>

          {/* Question Text */}
          <div className="flex-1 flex flex-col justify-center items-center text-center px-2">
            <p className="text-base md:text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
              {card.question}
            </p>
          </div>

          {/* Footer Instruction */}
          <div className="flex justify-center items-center gap-1.5 text-xs font-bold text-slate-400 pt-4 border-t border-slate-50 dark:border-slate-800/50">
            <RotateCw className="w-3.5 h-3.5" />
            <span>Tap to flip and reveal answer</span>
          </div>
        </div>

        {/* BACK SIDE */}
        <div
          className="absolute inset-0 w-full h-full flex flex-col bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl p-6"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400">
              ANSWER CITATION
            </span>
            <button
              onClick={handleBookmarkClick}
              className="p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
            </button>
          </div>

          {/* Answer Text */}
          <div className="flex-1 flex flex-col justify-center items-center text-center overflow-y-auto px-2">
            <p className="text-sm md:text-base font-semibold text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {card.answer}
            </p>
          </div>

          {/* Micro interaction check buttons */}
          <div className="flex justify-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {onSwipeLeft && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSwipeLeft();
                  setFlipped(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400 text-xs font-bold transition-all"
              >
                <X className="w-3.5 h-3.5" />
                <span>Need Review</span>
              </button>
            )}
            {onSwipeRight && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSwipeRight();
                  setFlipped(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-200 text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-950/20 dark:border-green-900/30 dark:text-green-400 text-xs font-bold transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Got It</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Flashcard;
