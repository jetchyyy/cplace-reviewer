import type { LightningItem } from '../../types';
import far from './far.json';
import afar from './afar.json';
import aud from './aud.json';
import tax from './tax.json';
import rfbt from './rfbt.json';
import mas from './mas.json';

/** One JSON file per subject so subjects can be expanded independently. */
export const LIGHTNING: LightningItem[] = [
  ...(far as LightningItem[]),
  ...(afar as LightningItem[]),
  ...(aud as LightningItem[]),
  ...(tax as LightningItem[]),
  ...(rfbt as LightningItem[]),
  ...(mas as LightningItem[]),
];

export default LIGHTNING;
