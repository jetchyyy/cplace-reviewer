/** Quint-out: entrances and small UI moves. Expo-out: long reveals. */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

/** Stagger items in a row, capped so late items don't lag. */
export const stagger = (i: number, step = 0.07) => Math.min(i, 5) * step;

export const fmt = (n: number) => n.toLocaleString('en-PH');
