import { useRequestContext } from 'hono/jsx-renderer';
import { makePillStyle, palette } from '../lib/theme';

const filters = [
  { href: '/', label: 'All', value: undefined },
  { href: '/?filter=active', label: 'Active', value: 'active' },
  { href: '/?filter=completed', label: 'Completed', value: 'completed' },
] as const;

export const TodoFilter = () => {
  const current = useRequestContext().req.query('filter');

  return (
    <nav aria-label="Filter tasks" style={{ display: 'flex', gap: '0.5rem' }}>
      {filters.map(({ href, label, value }) => (
        <a
          aria-current={current === value ? 'page' : undefined}
          href={href}
          style={{
            ...makePillStyle(current === value ? palette.accent : palette.muted),
            textDecoration: 'none',
          }}
        >
          {label}
        </a>
      ))}
    </nav>
  );
};
