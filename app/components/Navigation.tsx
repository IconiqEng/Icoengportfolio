"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { navLinks, site } from "../lib/site";
import MarkSvg from "./MarkSvg";

/** The section currently crossing the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return active;
}

export default function Navigation() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const [tight, setTight] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setTight(y > 80));
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const reset = () => setOpen(false);
    document.documentElement.classList.add("menu-open");
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    wide.addEventListener("change", reset);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      wide.removeEventListener("change", reset);
    };
  }, [open]);

  return (
    <header ref={header} className="nav" data-tight={tight}>
      <nav aria-label="Main" className="nav-row">
        <a href="#home" className="flex items-center gap-2.5 rounded-full" onClick={close}>
          <MarkSvg className="h-7 w-auto text-olive" />
          <span className="text-lg font-extrabold tracking-[-0.03em]">{site.name}</span>
        </a>

        <ul className="hidden items-center lg:flex">
          {navLinks.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`} aria-current={active === link.id ? "true" : undefined} className="nav-link">
                {link.label}
                {active === link.id && (
                  <motion.span layoutId="nav-ball" className="ball" transition={{ type: "spring", stiffness: 300, damping: 26 }} />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-small max-[24rem]:hidden" onClick={close}>
            Start a project
          </a>
          <button
            ref={toggle}
            type="button"
            className="menu-toggle lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>

      {/* Folded with CSS: Framer Motion holds the scroll position while it measures a height, which stops the jump. */}
      <div id="mobile-menu" className="fold lg:hidden" data-open={open} inert={!open}>
        <div>
          <ul className="px-6 pt-2 pb-6">
            {[...navLinks, { label: "Contact", id: "contact" }].map((link) => (
              <li key={link.id}>
                <a href={`#${link.id}`} onClick={close} className="block py-1.5 font-display text-[1.9rem] leading-snug">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
