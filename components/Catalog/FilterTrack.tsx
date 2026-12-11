"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

const RADIUS = 14;

/**
 * Recorta a camada de destaque (fundo verde + texto escuro) no formato da
 * opção ativa. Como o texto escuro faz parte da própria camada recortada,
 * ele nunca fica sobre o fundo errado enquanto o destaque desliza.
 */
function placeHighlight(rail: HTMLElement, animate: boolean) {
  const overlay = rail.querySelector<HTMLElement>("[data-overlay]");
  const active = rail.querySelector<HTMLElement>('[aria-current="page"]');
  if (!overlay || !active) return;

  const box = rail.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  const clip = `inset(0 ${box.right - item.right}px 0 ${item.left - box.left}px round ${RADIUS}px)`;

  if (animate) {
    overlay.style.clipPath = clip;
    return;
  }
  overlay.style.transition = "none";
  overlay.style.clipPath = clip;
  void overlay.offsetWidth; // aplica sem animar antes de devolver a transição
  overlay.style.transition = "";
}

/** Em telas estreitas o "cano" rola: mantém a opção ativa no centro. */
function centerActive(scroller: HTMLElement) {
  const active = scroller.querySelector<HTMLElement>('[aria-current="page"]');
  if (!active || scroller.scrollWidth <= scroller.clientWidth) return;
  const box = scroller.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  const left =
    item.left - box.left + scroller.scrollLeft - (box.width - item.width) / 2;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scroller.scrollTo({
    left: Math.max(0, left),
    behavior: reduced ? "auto" : "smooth",
  });
}

export default function FilterTrack({
  activeKey,
  label,
  className,
  railClassName,
  children,
}: {
  activeKey: string;
  label: string;
  className?: string;
  railClassName?: string;
  children: ReactNode;
}) {
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // Antes da pintura: posiciona o destaque (sem animar na primeira vez).
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const ready = rail.hasAttribute("data-ready");
    placeHighlight(rail, ready);
    rail.setAttribute("data-ready", "");
    if (navRef.current) centerActive(navRef.current);
  }, [activeKey]);

  // Fontes carregando ou mudança de tamanho alteram as larguras.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const observer = new ResizeObserver(() => placeHighlight(rail, false));
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  return (
    <nav ref={navRef} aria-label={label} className={className}>
      <div ref={railRef} className={railClassName}>
        {children}
      </div>
    </nav>
  );
}
