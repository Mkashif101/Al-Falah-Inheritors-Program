// Stand-in for next/link in the single-file demo: routes via the URL hash.
import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode };

export default function Link({ href, children, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      href={"#" + href}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) window.scrollTo(0, 0);
      }}
    >
      {children}
    </a>
  );
}
