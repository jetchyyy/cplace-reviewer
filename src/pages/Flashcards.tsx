import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Shuffle, Check, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Flashcard } from '../components/cards/Flashcard';
import flashcardsData from '../data/flashcards';
import { Flashcard as FlashcardType, Bookmark } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { shuffleArray } from '../lib/utils';
import { useTrack } from '../lib/tracks';

export const Flashcards: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeSubject, setActiveSubject] = useState('ALL');
  const [cards, setCards] = useState<FlashcardType[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  
  // Track swipes / memory progress
  const [knownCount, setKnownCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>('cpa-bookmarks', []);

  const track = useTrack();
  const subjects = ['ALL', ...track.subjects];

  useEffect(() => {
    // Resolve active subject filter from query parameter
    const subParam = searchParams.get('subject');
    const requested = subParam ? subParam.toUpperCase() : 'ALL';
    const activeSub = (track.subjects as string[]).includes(requested) ? requested : 'ALL';
    setActiveSubject(activeSub);

    // Filter cards
    const filtered = activeSub === 'ALL'
      ? flashcardsData.filter(c => (track.subjects as string[]).includes(c.subjectCode))
      : flashcardsData.filter(c => c.subjectCode === activeSub);
    
    setCards(filtered as FlashcardType[]);
    setCurrentIdx(0);
    setKnownCount(0);
    setReviewCount(0);
  }, [searchParams, track]);

  const handleSubjectChange = (sub: string) => {
    setSearchParams({ subject: sub.toLowerCase() });
  };

  const handleShuffle = () => {
    setCards(shuffleArray(cards));
    setCurrentIdx(0);
    setKnownCount(0);
    setReviewCount(0);
  };

  const handleNext = () => {
    if (currentIdx < cards.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const toggleBookmark = (cardId: string, subjectCode: string) => {
    setBookmarks(prev => {
      const exists = prev.some(b => b.questionId === cardId);
      if (exists) {
        return prev.filter(b => b.questionId !== cardId);
      } else {
        return [
          ...prev,
          {
            questionId: cardId,
            subjectCode: subjectCode.toUpperCase(),
            timestamp: Date.now()
          }
        ];
      }
    });
  };

  const isCardBookmarked = (cardId: string) => {
    return bookmarks.some(b => b.questionId === cardId);
  };

  const handleKnown = () => {
    setKnownCount(prev => prev + 1);
    handleNext();
  };

  const handleReview = () => {
    setReviewCount(prev => prev + 1);
    handleNext();
  };

  const totalCards = cards.length;
  const currentCard = cards[currentIdx];

  return (
    <PageWrapper>
      {/* Title & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">
            Concept Flashcards
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Active recall memory drills for codal articles, tax laws, and GAAP standards.
          </p>
        </div>

        {/* Shuffle & Actions */}
        <div className="flex gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleShuffle}>
            <Shuffle className="w-4 h-4 mr-1.5" />
            Shuffle Cards
          </Button>
        </div>
      </div>

      {/* Filter Badges Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-hide border-b border-slate-50 dark:border-slate-800/80">
        {subjects.map(sub => (
          <button
            key={sub}
            onClick={() => handleSubjectChange(sub)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeSubject === sub
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10'
                : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-800'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {totalCards === 0 ? (
        <Card className="p-8 text-center max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No cards found</p>
          <p className="text-xs text-slate-400 mt-1">Try changing your subject filter above.</p>
        </Card>
      ) : (
        <div className="flex flex-col items-center gap-6">
          {/* Progress Indicator */}
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Card {currentIdx + 1} of {totalCards}
          </div>

          {/* Flashcard Component */}
          {currentCard && (
            <Flashcard
              card={currentCard}
              isBookmarked={isCardBookmarked(currentCard.id)}
              onBookmarkToggle={() => toggleBookmark(currentCard.id, currentCard.subjectCode)}
              onSwipeRight={handleKnown}
              onSwipeLeft={handleReview}
            />
          )}

          {/* Manual navigation arrows */}
          <div className="flex gap-4 items-center">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentIdx === 0}
              onClick={handlePrev}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            {/* Swipes Tally */}
            <div className="flex gap-4 text-xs font-bold select-none">
              <span className="text-green-600 bg-green-50 dark:bg-green-950/20 px-3 py-1 rounded-lg">
                Got It: {knownCount}
              </span>
              <span className="text-red-600 bg-red-50 dark:bg-red-950/20 px-3 py-1 rounded-lg">
                Review: {reviewCount}
              </span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              disabled={currentIdx === totalCards - 1}
              onClick={handleNext}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};
export default Flashcards;
