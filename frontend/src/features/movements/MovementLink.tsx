import { Link } from 'react-router-dom';

import { movementSlug, useMovements } from '@/features/movements/useMovements';

/** A movement name as a kicker that opens its section on /movements. Labels
 *  outside the editorial list (e.g. "Contemporary") stay plain text, since
 *  there's no section to open. */
export function MovementLink({ name, className }: { name: string; className?: string }) {
  const movements = useMovements();
  const slug = movementSlug(name);
  const classes = ['eyebrow', className].filter(Boolean).join(' ');

  if (!movements.data?.some((m) => m.slug === slug)) {
    return <span className={classes}>{name}</span>;
  }
  return (
    <Link
      to={`/movements#${slug}`}
      title={`See ${name} on the timeline`}
      className={`${classes} transition hover:text-accent`}
    >
      {name}
    </Link>
  );
}
