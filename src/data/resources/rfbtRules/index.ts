import type { LawGroup } from '../types';
import { CIVIL_RULES } from './civil';
import { COMMERCIAL_RULES } from './commercial';
import { REGULATORY_RULES } from './regulatory';

export const RFBT_RULES: LawGroup[] = [...CIVIL_RULES, ...COMMERCIAL_RULES, ...REGULATORY_RULES];
