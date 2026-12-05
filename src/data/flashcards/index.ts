import type { Flashcard } from '../../types';
import far from './far.json';
import afar from './afar.json';
import aud from './aud.json';
import tax from './tax.json';
import rfbt from './rfbt.json';
import mas from './mas.json';
import ctt from './ctt.json';
import ctb from './ctb.json';
import cb from './cb.json';
import cat from './cat.json';

/** All flashcards, one JSON file per subject so subjects can be edited independently. */
export const FLASHCARDS: Flashcard[] = [
  ...(far as Flashcard[]),
  ...(afar as Flashcard[]),
  ...(aud as Flashcard[]),
  ...(tax as Flashcard[]),
  ...(rfbt as Flashcard[]),
  ...(mas as Flashcard[]),
  ...(ctt as Flashcard[]),
  ...(ctb as Flashcard[]),
  ...(cb as Flashcard[]),
  ...(cat as Flashcard[]),
];

export default FLASHCARDS;
