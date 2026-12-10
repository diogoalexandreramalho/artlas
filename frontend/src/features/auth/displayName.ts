/** Turn an account email into a friendly display name for the nav avatar.
 *
 * `ana.silva93@x.com` → "Ana Silva": take the local part, drop digits, split
 * on `.`, `_` or `-`, and capitalise each piece. Falls back to the raw local
 * part when nothing is left (e.g. `1234@x.com`). */
export function displayNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const words = local
    .replace(/\d+/g, '')
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1));
  return words.join(' ') || local;
}
