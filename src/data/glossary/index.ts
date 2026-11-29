import type { GlossaryEntry } from '../../types';
import far from './far.json';
import afar from './afar.json';
import aud from './aud.json';
import tax from './tax.json';
import rfbt from './rfbt.json';
import mas from './mas.json';

/** One JSON file per subject so subjects can be expanded independently. */
export const GLOSSARY: GlossaryEntry[] = [
  ...(far as GlossaryEntry[]),
  ...(afar as GlossaryEntry[]),
  ...(aud as GlossaryEntry[]),
  ...(tax as GlossaryEntry[]),
  ...(rfbt as GlossaryEntry[]),
  ...(mas as GlossaryEntry[]),
];

export default GLOSSARY;
