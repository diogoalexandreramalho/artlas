/** Full-bleed accent footer (Artlas Design → Footer): wordmark, two links,
 *  and the image-credit line.
 *
 * "About us" and "Contact" have no pages yet, so they render as plain text
 * until those routes land. */

const LINKS = ['About us', 'Contact'];

export function Footer() {
  return (
    <footer
      className="grid items-center gap-7 bg-accent px-10 pb-7 pt-10 text-on-accent"
      style={{ gridTemplateColumns: '1fr auto', marginTop: 80, fontSize: 13 }}
    >
      <div className="brand text-[32px] text-white">
        Artlas<span className="opacity-60">.</span>
      </div>
      <nav className="flex items-center gap-8 text-[15px]">
        {LINKS.map((label) => (
          <span key={label} className="cursor-default text-white">
            {label}
          </span>
        ))}
      </nav>
      <div
        className="col-span-full flex justify-between pt-6"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.18)',
          fontSize: 12,
          color: 'rgba(255,255,255,0.7)',
        }}
      >
        <span>© 2026 Artlas. Image data via Wikimedia Commons & participating museums.</span>
      </div>
    </footer>
  );
}
