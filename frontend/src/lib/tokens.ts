/** Read a design token (a CSS variable on `:root`, see styles/index.css).
 *
 * For places that can't use Tailwind classes or `var(--…)` — e.g. MapLibre
 * paint properties, which need literal colour strings. */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}
