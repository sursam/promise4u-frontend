'use client';

import { useMemo } from 'react';
import { usePathname as useNextPathname, useRouter as useNextRouter } from 'next/navigation';
import { managePath, localManagePath } from './path';

export { useSearchParams, useParams, useSelectedLayoutSegment, useSelectedLayoutSegments, notFound } from 'next/navigation';

// Existing admin code uses paths relative to the admin section.
export function usePathname() {
  return localManagePath(useNextPathname());
}

export function useRouter() {
  const router = useNextRouter();
  return useMemo(() => ({
    ...router,
    push: (href: string, options?: Parameters<typeof router.push>[1]) => router.push(managePath(href), options),
    replace: (href: string, options?: Parameters<typeof router.replace>[1]) => router.replace(managePath(href), options),
    prefetch: (href: string, options?: Parameters<typeof router.prefetch>[1]) => router.prefetch(managePath(href), options),
  }), [router]);
}

export { redirect, permanentRedirect } from 'next/navigation';
