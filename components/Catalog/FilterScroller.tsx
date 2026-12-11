"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Contêiner rolável do filtro. Em telas estreitas o "cano" não cabe inteiro,
 * então a opção ativa é centralizada sempre que o filtro muda.
 */
export default function FilterScroller({
  activeKey,
  className,
  label,
  children,
}: {
  activeKey: string;
  className?: string;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const scroller = ref.current;
    const active = scroller?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (!scroller || !active) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;

    const box = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const left =
      item.left - box.left + scroller.scrollLeft - (box.width - item.width) / 2;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scroller.scrollTo({
      left: Math.max(0, left),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeKey]);

  return (
    <nav ref={ref} aria-label={label} className={className}>
      {children}
    </nav>
  );
}
