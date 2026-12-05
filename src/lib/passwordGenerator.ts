const GROUPS = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%&*+-_='];
function randomIndex(max: number): number {
  if (!globalThis.crypto?.getRandomValues) throw new Error('Secure randomness requires HTTPS.');
  const limit = Math.floor(256 / max) * max;
  const bytes = new Uint8Array(1);
  let value = 0;
  do { crypto.getRandomValues(bytes); value = bytes[0]; } while (value >= limit);
  return value % max;
}
export function generateSecurePassword(length = 20): string {
  if (!Number.isInteger(length) || length < 16 || length > 64) throw new Error('Password length must be 16–64.');
  const alphabet = GROUPS.join('');
  const chars = GROUPS.map(group => group[randomIndex(group.length)]);
  while (chars.length < length) chars.push(alphabet[randomIndex(alphabet.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
