import { usePathname } from 'next/navigation';

export function useLocation() {
  const pathname = usePathname();

  const paths = pathname.split('/').filter(Boolean);

  // Organization Context
  const slug = paths[0] === 'organizations' ? paths[1] : undefined;
  const base = slug ? `/organizations/${slug}` : '';

  // Routes Inside the Context
  const routes = slug ? paths.slice(2) : paths;
  const section = routes[0] ?? 'overview';

  return { pathname, slug, base, routes, section };
}
