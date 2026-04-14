// src/components/ScrollEnhancer.jsx
// Drop this component once inside your <Home /> (or App root) and it handles everything.

import { useEffect, useRef } from "react";
import "./CustomScrollbar.css";           // ← adjust path if needed

const SECTIONS = [
  { id: "hero-section",     label: "Home"     },
  { id: "features-section", label: "Features" },
  { id: "contact-section",  label: "Contact"  },
  { id: "map-section",      label: "Location" },
  { id: "footer-section",   label: "Footer"   },
];

export default function ScrollEnhancer() {
  const progressRef  = useRef(null);
  const topBtnRef    = useRef(null);
  const dotsRef      = useRef([]);

  /* ── Create DOM nodes once ─────────────────────────────────────── */
  useEffect(() => {
    /* Progress bar */
    const bar = document.createElement("div");
    bar.id = "scroll-progress-bar";
    document.body.appendChild(bar);
    progressRef.current = bar;

    /* Scroll-to-top button */
    const btn = document.createElement("button");
    btn.id = "scroll-to-top";
    btn.title = "Back to top";
    btn.setAttribute("aria-label", "Scroll to top");
    btn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
    document.body.appendChild(btn);
    topBtnRef.current = btn;

    /* Section dots */
    const nav = document.createElement("nav");
    nav.id = "section-dots";
    nav.setAttribute("aria-label", "Page sections");

    SECTIONS.forEach(({ id, label }, i) => {
      const dot = document.createElement("button");
      dot.className = "section-dot";
      dot.setAttribute("data-label", label);
      dot.setAttribute("aria-label", `Go to ${label}`);
      dot.addEventListener("click", () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
      nav.appendChild(dot);
      dotsRef.current[i] = dot;
    });

    document.body.appendChild(nav);

    return () => {
      bar.remove();
      btn.remove();
      nav.remove();
    };
  }, []);

  /* ── Scroll listener ───────────────────────────────────────────── */
  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const total    = document.documentElement.scrollHeight - window.innerHeight;
      const pct      = total > 0 ? (scrolled / total) * 100 : 0;

      /* Progress bar */
      if (progressRef.current) progressRef.current.style.width = `${pct}%`;

      /* Scroll-to-top visibility */
      if (topBtnRef.current) {
        topBtnRef.current.classList.toggle("visible", scrolled > 300);
      }

      /* Active dot */
      const midpoint = scrolled + window.innerHeight / 2;
      SECTIONS.forEach(({ id }, i) => {
        const el  = document.getElementById(id);
        const dot = dotsRef.current[i];
        if (!el || !dot) return;

        const top    = el.offsetTop;
        const bottom = top + el.offsetHeight;
        dot.classList.toggle("active", midpoint >= top && midpoint < bottom);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // init on mount
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null; // renders nothing – all DOM is imperative
}