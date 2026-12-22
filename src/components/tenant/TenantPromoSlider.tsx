"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TENANT_LOGIN_PROMO_SLIDES,
  type TenantLoginPromoSlide,
} from "@/lib/tenant/login-promos";

const AUTO_ADVANCE_MS = 5500;

export default function TenantPromoSlider({
  slides = TENANT_LOGIN_PROMO_SLIDES,
}: {
  slides?: TenantLoginPromoSlide[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const slide = slides[index] ?? slides[0];

  useEffect(() => {
    if (paused || count < 2) return;
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (!slide) return null;

  function goTo(next: number) {
    setIndex((next + count) % count);
  }

  return (
    <section
      className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-900 text-white shadow-sm"
      aria-roledescription="carousel"
      aria-label="Tenant portal highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="relative min-h-[280px] bg-[radial-gradient(circle_at_top_right,_rgba(225,143,10,0.28),_transparent_42%),linear-gradient(160deg,#0f172a_0%,#1e293b_58%,#0f172a_100%)] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">{slide.eyebrow}</p>
        <h2 className="mt-3 max-w-md font-display text-2xl font-semibold leading-tight sm:text-3xl">
          {slide.title}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-stone-300 sm:text-base">{slide.body}</p>
        <Link
          href={slide.href}
          className="mt-6 inline-flex rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-500"
        >
          {slide.ctaLabel}
        </Link>

        <div className="mt-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:bg-white/10"
              aria-label="Previous highlight"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:bg-white/10"
              aria-label="Next highlight"
            >
              ›
            </button>
          </div>
          <div className="flex items-center gap-2" role="tablist" aria-label="Highlight slides">
            {slides.map((item, slideIndex) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={slideIndex === index}
                aria-label={`Show ${item.eyebrow}`}
                onClick={() => setIndex(slideIndex)}
                className={`h-2.5 rounded-full transition-all ${
                  slideIndex === index ? "w-6 bg-accent-500" : "w-2.5 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {slide.eyebrow}: {slide.title}
        </p>
      </div>
    </section>
  );
}
