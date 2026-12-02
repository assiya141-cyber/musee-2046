"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { s } from "./classes";

/**
 * Fait apparaître son contenu quand il entre à l'écran (fondu + léger glissé).
 * Sans JavaScript ou avec « moins de mouvement », le contenu est simplement visible
 * (voir .ia-reveal dans ia.css).
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-shown={shown} className={`${s.reveal} ${className}`}>
      {children}
    </div>
  );
}
