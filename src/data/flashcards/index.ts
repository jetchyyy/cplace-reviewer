import type { Flashcard } from '../../types';
import far from './far.json';
import afar from './afar.json';
import aud from './aud.json';
import tax from './tax.json';
import rfbt from './rfbt.json';
import mas from './mas.json';

/** All flashcards, one JSON file per subject so subjects can be edited independently. */
export const FLASHCARDS: Flashcard[] = [
  ...(far as Flashcard[]),
  ...(afar as Flashcard[]),
  ...(aud as Flashcard[]),
  ...(tax as Flashcard[]),
  ...(rfbt as Flashcard[]),
  ...(mas as Flashcard[]),
];

export default FLASHCARDS;
