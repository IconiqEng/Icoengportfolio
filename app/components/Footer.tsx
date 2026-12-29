"use client";

import { useEffect, useRef } from "react";
import { navLinks, site } from "../lib/site";
import Edge from "./Edge";
import { settle } from "./engine/actions";
import { live, watchOpening } from "./engine/store";
import Letters, { Split } from "./Letters";
import MotionToggle from "./MotionToggle";

/** The page opens on to the chosen world one last time, behind the name. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stop = watchOpening(el);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) live.heroExit = 0;
      settle(entry.isIntersecting ? "footer" : "hero");
    });
    observer.observe(el);
    return () => {
      stop();
      observer.disconnect();
    };
  }, []);

  return (
    <footer ref={root} className="footer on-ground">
      <Edge shape="hill" />
      <p className="footer-sign">
        <Letters label={site.name} weights={[600, 800]} reveal={false}>
          <Split text={site.name} />
        </Letters>
      </p>
      <div className="footer-panel on-paper fill">
        <div className="flex flex-wrap items-start justify-between gap-x-14 gap-y-7">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-2 font-semibold">
              {[...navLinks, { label: "Contact", id: "contact" }].map((link) => (
                <li key={link.id}>
                  <a className="text-link" href={`#${link.id}`}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="flex flex-wrap gap-x-7 gap-y-2 font-semibold">
            {site.social.map((social) => (
              <li key={social.name}>
                <a className="text-link" href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 text-[0.95rem]">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <MotionToggle className="text-link font-semibold" />
        </div>
      </div>
    </footer>
  );
}
