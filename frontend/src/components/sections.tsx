import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Icon } from '@/components/Icon';

/** Tiny uppercase preamble label, used above section titles. */
export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={['eyebrow', className].filter(Boolean).join(' ')}>{children}</span>;
}

/** Editorial section heading: eyebrow + display title + optional CTA, with a thin rule below. */
export function SectionHeader({
  eyebrow,
  title,
  link,
  to,
  size = 40,
}: {
  eyebrow?: string;
  title: ReactNode;
  /** CTA label (e.g. "View all"). */
  link?: string;
  /** CTA target route. */
  to?: string;
  /** Title size in px. */
  size?: number;
}) {
  return (
    <div className="flex items-end justify-between border-b border-line pb-4">
      <div>
        {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
        <h2 className="display m-0" style={{ fontSize: size }}>
          {title}
        </h2>
      </div>
      {link && to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1.5 pb-1 text-sm text-ink-2 hover:text-ink"
        >
          {link}
          <Icon.arrow />
        </Link>
      )}
    </div>
  );
}

/** A titled group of search results, with its count in an accent pill. */
export function Bucket({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="mt-20">
      <div className="mb-5 flex items-baseline gap-3">
        <h2 className="font-display m-0 text-[32px] text-ink">{title}</h2>
        {count !== undefined && (
          <span className="inline-flex h-6 min-w-6 items-center justify-center self-center rounded-pill bg-accent px-[7px] text-xs font-semibold text-on-accent">
            {count}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}
