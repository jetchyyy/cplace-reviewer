import type { GlossaryEntry } from '../../types';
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

/** One JSON file per subject so subjects can be expanded independently. */
export const GLOSSARY: GlossaryEntry[] = [
  ...(far as GlossaryEntry[]),
  ...(afar as GlossaryEntry[]),
  ...(aud as GlossaryEntry[]),
  ...(tax as GlossaryEntry[]),
  ...(rfbt as GlossaryEntry[]),
  ...(mas as GlossaryEntry[]),
  ...(ctt as GlossaryEntry[]),
  ...(ctb as GlossaryEntry[]),
  ...(cb as GlossaryEntry[]),
  ...(cat as GlossaryEntry[]),
];

export default GLOSSARY;
