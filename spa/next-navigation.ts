// Stand-in for next/navigation in the single-file demo.
import { useEffect, useState } from "react";

export function currentPath() {
  const h = window.location.hash.replace(/^#/, "") || "/";
  return h.split("?")[0] || "/";
}

export function usePathname() {
  const [path, setPath] = useState(currentPath());
  useEffect(() => {
    const on = () => setPath(currentPath());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}

export function useRouter() {
  return {
    push: (href: string) => {
      window.location.hash = href;
      window.scrollTo(0, 0);
    },
  };
}

export function notFound(): never {
  throw new Error("not found");
}
