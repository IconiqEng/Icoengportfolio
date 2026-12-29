"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { navLinks } from "../lib/site";
import { getWorld } from "../lib/worlds";
import { wear } from "./engine/actions";
import { useSite } from "./engine/useSite";
import MarkSvg from "./MarkSvg";
import MotionToggle from "./MotionToggle";
import WorldPicker, { CurrentWorld, swatchShape } from "./WorldPicker";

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
    ["home", ...navLinks.map((l) => l.id), "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return active;
}

type Panel = "menu" | "worlds" | null;

export default function Navigation() {
  const active = useActiveSection();
  const world = getWorld(useSite("world"));
  const [panel, setPanel] = useState<Panel>(null);
  const [tight, setTight] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setTight(y > 80));
  const header = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const flip = (next: Panel, button: HTMLButtonElement) => {
    opener.current = button;
    setPanel((p) => (p === next ? null : next));
  };
  const close = () => setPanel(null);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(null);
      opener.current?.focus();
    };
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setPanel(null);
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const reset = () => setPanel(null);
    document.documentElement.classList.toggle("menu-open", panel === "menu");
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
  }, [panel]);

  return (
    <header ref={header} className="nav on-paper" data-tight={tight}>
      <nav aria-label="Main" className="nav-row">
        <a href="#home" className="flex items-center gap-3 rounded-2xl" onClick={close}>
          <MarkSvg className="h-8 w-auto" />
          <span className="font-display text-lg font-bold tracking-[-0.04em]">IconiqEng</span>
        </a>

        <ul className="hidden items-center lg:flex">
          {navLinks.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`} aria-current={active === link.id ? "true" : undefined} className="nav-link">
                {active === link.id && (
                  <motion.span
                    layoutId="nav-marker"
                    className="nav-marker"
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  />
                )}
                <span>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="swatch-button"
            aria-expanded={panel === "worlds"}
            aria-controls="worlds-pop"
            aria-label={`Change the look of the site. Now: ${world.name}`}
            onClick={(e) => flip("worlds", e.currentTarget)}
          >
            <span className="swatch" style={{ "--shape": swatchShape[world.id] } as React.CSSProperties} />
          </button>
          <a href="#contact" className="btn btn-primary btn-small hidden lg:inline-flex">
            Start your project
          </a>
          <button
            type="button"
            className="menu-toggle lg:hidden"
            aria-expanded={panel === "menu"}
            aria-controls="mobile-menu"
            aria-label={panel === "menu" ? "Close menu" : "Open menu"}
            onClick={(e) => flip("menu", e.currentTarget)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {panel === "worlds" && (
          <motion.div
            id="worlds-pop"
            className="worlds-pop"
            style={{ transformOrigin: "85% 0%" }}
            initial={{ opacity: 0, scale: 0.8, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            <p>
              The site is wearing <CurrentWorld />.
            </p>
            <WorldPicker value={world.id} onPick={wear} label="Look of the site" className="my-4 -mx-1 gap-1" />
            <MotionToggle className="text-link font-semibold" />
          </motion.div>
        )}
        {panel === "menu" && (
          <motion.div
            id="mobile-menu"
            className="overflow-hidden lg:hidden"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="px-5 pt-1 pb-6">
              <ul>
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.045, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={close}
                      className="block py-1.5 font-display text-4xl font-semibold tracking-[-0.05em]"
                    >
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <a href="#contact" className="btn btn-primary mt-5 w-full" onClick={close}>
                Start your project
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
