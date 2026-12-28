import { usePathname } from 'next/navigation';

export function useLocation() {
  const pathname = usePathname();

  // Motakaro or Organization First
  const [slug, ...routes] = pathname.split('/').filter(Boolean);
  const isInternal = slug === 'motakaro';
  const base = `/${slug}`;

  const section = routes[0] ?? 'overview';

  return { pathname, slug, base, isInternal, routes, section };
}
