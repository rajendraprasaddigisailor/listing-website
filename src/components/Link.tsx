import React from 'react';
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router-dom';
import { stripTrailingSlash } from '../lib/urls';

export interface LinkProps extends Omit<RouterLinkProps, 'to'> {
  to?: string;
  href?: string;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, children, ...props }, ref) => {
    const rawTarget = to || href || '/';
    let target = rawTarget;
    if (rawTarget.startsWith('/') && !rawTarget.startsWith('//')) {
      const [pathPart, rest] = rawTarget.split(/(?=[?#])/);
      const cleanPath = stripTrailingSlash(pathPart || '/');
      target = rest ? `${cleanPath}${rest}` : cleanPath;
    }
    return (
      <RouterLink ref={ref} to={target} {...props}>
        {children}
      </RouterLink>
    );
  }
);

Link.displayName = 'Link';

export default Link;

