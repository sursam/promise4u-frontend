"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Dropdown } from "react-bootstrap";

export default function RowActions({ label, children }: { label: string; children: ReactNode }) {
  const toggleId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const toggle = toggleRef.current;
    const menu = menuRef.current;
    if (!open || !toggle || !menu) return;

    const viewport = window.visualViewport;
    const position = () => {
      const anchor = toggle.getBoundingClientRect();
      const padding = 8;
      const gap = 6;
      const leftEdge = (viewport?.offsetLeft ?? 0) + padding;
      const topEdge = (viewport?.offsetTop ?? 0) + padding;
      const rightEdge = leftEdge + (viewport?.width ?? document.documentElement.clientWidth) - 2 * padding;
      const bottomEdge = topEdge + (viewport?.height ?? document.documentElement.clientHeight) - 2 * padding;
      const below = bottomEdge - anchor.bottom - gap;
      const above = anchor.top - topEdge - gap;
      const opensAbove = menu.scrollHeight > below && above > below;

      menu.style.maxHeight = `${Math.max(0, opensAbove ? above : below)}px`;
      const width = menu.offsetWidth;
      const top = opensAbove ? anchor.top - gap - menu.offsetHeight : anchor.bottom + gap;
      menu.style.top = `${Math.max(topEdge, top)}px`;
      menu.style.left = `${Math.max(leftEdge, Math.min(anchor.right - width, rightEdge - width))}px`;
    };

    position();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setOpen(false);
    });
    observer.observe(toggle);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    viewport?.addEventListener("scroll", position);
    viewport?.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
      viewport?.removeEventListener("scroll", position);
      viewport?.removeEventListener("resize", position);
    };
  }, [open]);

  return (
    <Dropdown show={open} onToggle={setOpen} className="cms-actions-dropdown" focusFirstItemOnShow="keyboard">
      <Dropdown.Toggle ref={toggleRef} id={toggleId} as="button" type="button" className="cms-actions-toggle" aria-label={`Actions for ${label}`}>
        <span className="material-symbols-outlined" aria-hidden="true">more_vert</span>
      </Dropdown.Toggle>
      {/* Responsive alignment disables Popper so placement uses the button's viewport coordinates. */}
      <Dropdown.Menu ref={menuRef} align={{ sm: "end" }} className="cms-actions-menu">
        {children}
      </Dropdown.Menu>
    </Dropdown>
  );
}
