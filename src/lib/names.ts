/** Up to two initials from a name, for the round button that opens your page. */
export function initials(name?: string | null): string {
  return (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
