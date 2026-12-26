import { useEffect, useState } from "react";

/** True once the page was scrolled this far, and from then on. */
export function useHasScrolled(distance: number): boolean {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (hasScrolled) return;
    const check = () => {
      if (window.scrollY > distance) setHasScrolled(true);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [distance, hasScrolled]);

  return hasScrolled;
}
