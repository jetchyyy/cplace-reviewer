/** True when every typed word appears somewhere in the text. */
export const matchesQuery = (query: string, ...text: (string | undefined)[]) => {
  const hay = text.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
};
