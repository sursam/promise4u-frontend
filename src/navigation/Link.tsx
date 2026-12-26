'use client';

import NextLink from 'next/link';
import { forwardRef, ComponentProps } from 'react';
import { managePath } from './path';

const Link = forwardRef<HTMLAnchorElement, ComponentProps<typeof NextLink>>(function ManageLink({ href, ...props }, ref) {
  const target = typeof href === 'string' ? managePath(href) : {
    ...href,
    pathname: href.pathname ? managePath(href.pathname) : href.pathname,
  };
  return <NextLink ref={ref} href={target} {...props} />;
});

export default Link;
