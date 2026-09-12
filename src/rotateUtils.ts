const DAY_MS = 24 * 60 * 60 * 1000;

// Rotates the list daily so items cycle positions — the front card moves to the
// back and a different card reaches the front each day.
export function rotateByDay<T>(arr: T[]): T[] {
  if (arr.length < 2) return arr;
  const days = Math.floor(Date.now() / DAY_MS);
  const offset = ((days % arr.length) + arr.length) % arr.length;
  return [...arr.slice(offset), ...arr.slice(0, offset)];
}