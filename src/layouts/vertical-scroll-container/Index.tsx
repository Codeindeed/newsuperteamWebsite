import React, { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Navigation from "../navigation/Index";
import { getSectionTop, ScrollContext } from "./context";

// Pages keep importing these from here. Anything rendered by Navigation
// (the mobile menu, SiteLink) must import them from "./context" instead, or
// the import graph turns into a cycle again.
export { getSectionTop, scrollToSection, useScrollContainer } from "./context";

interface SectionMetric {
  top: number;
  height: number;
}

interface VerticalScrollContainerProps {
  children: ReactNode;
  showProgress?: boolean;
  showScrollIndicator?: boolean;
}

const VerticalScrollContainer: React.FC<VerticalScrollContainerProps> = ({
  children,
  showProgress = true,
  showScrollIndicator = true,
}) => {
  const location = useLocation();
  const [showIndicator, setShowIndicator] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const metricsRef = useRef<SectionMetric[]>([]);
  const lastHandledPathRef = useRef<string | null>(null);

  const sections = React.Children.toArray(children);
  const sectionCount = sections.length;

  // Hash handling: smooth scroll within the same page, instant jump on mount
  // or cross-route navigation, with follow-up stabilization until user input.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!location.hash) {
      container.scrollTo({ top: 0, left: 0 });
      lastHandledPathRef.current = location.pathname;
      return;
    }

    const id = location.hash.slice(1);
    const withinPage = lastHandledPathRef.current === location.pathname;
    const start = performance.now();
    const inputEvents = ["wheel", "touchstart", "pointerdown"] as const;
    let interrupted = false;
    let frame = 0;
    let scrolledTo: number | null = null;
    let lastTop = container.scrollTop;
    let stableSince = start;

    const markInterrupted = () => {
      interrupted = true;
    };
    inputEvents.forEach((type) =>
      container.addEventListener(type, markInterrupted, { passive: true }),
    );
    window.addEventListener("keydown", markInterrupted);

    const tick = () => {
      const now = performance.now();
      const target = getSectionTop(container, id);

      if (scrolledTo === null) {
        if (target === null) {
          if (now - start < 3000) frame = window.requestAnimationFrame(tick);
          return;
        }
        container.scrollTo({
          top: target,
          behavior: withinPage ? "smooth" : "instant",
        });
        scrolledTo = target;
        lastHandledPathRef.current = location.pathname;
        lastTop = container.scrollTop;
        stableSince = now;
        frame = window.requestAnimationFrame(tick);
        return;
      }

      if (interrupted) return;

      const currentTop = container.scrollTop;
      if (currentTop !== lastTop) {
        lastTop = currentTop;
        stableSince = now;
      }

      const isStable = now - stableSince > 250;
      if (isStable && target !== null && Math.abs(currentTop - target) > 1) {
        container.scrollTo({ top: target, behavior: "instant" });
        lastTop = target;
        stableSince = now;
      }
      if (now - start < 3000) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      inputEvents.forEach((type) =>
        container.removeEventListener(type, markInterrupted),
      );
      window.removeEventListener("keydown", markInterrupted);
    };
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let viewportHeight = container.clientHeight;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyTransforms = () => {
      rafId = 0;
      const scrollTop = container.scrollTop;
      const maxScroll = container.scrollHeight - viewportHeight;
      const progress = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
      const shouldShow = progress < 5;
      setShowIndicator((prev) => (prev === shouldShow ? prev : shouldShow));

      if (prefersReducedMotion) return;

      const metrics = metricsRef.current;
      for (let i = 0; i < sectionCount; i++) {
        const contentEl = contentRefs.current[i];
        const metric = metrics[i];
        if (!contentEl || !metric || metric.height <= 0 || viewportHeight <= 0) {
          continue;
        }

        const isLast = i === sectionCount - 1;
        let distance = 0;

        if (scrollTop < metric.top) {
          const rawDistance = (metric.top - scrollTop) / viewportHeight;
          distance = Math.max(0, rawDistance * 1.5 - 0.2);
        } else {
          const scrollPastTop = scrollTop - metric.top;
          const internalScrollDepth = Math.max(
            0,
            metric.height - viewportHeight,
          );

          if (scrollPastTop > internalScrollDepth && !isLast) {
            const rawDistance =
              (scrollPastTop - internalScrollDepth) / viewportHeight;
            distance = Math.max(0, rawDistance * 1.5 - 0.2);
          }
        }

        const opacity = Math.max(0.3, 1 - distance * 0.5);
        const scale = Math.max(0.85, 1 - distance * 0.1);
        const translateY = (1 - opacity) * 50;

        contentEl.style.opacity = opacity.toFixed(3);
        contentEl.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      }
    };

    const measureSections = () => {
      viewportHeight = container.clientHeight;
      const nextMetrics: SectionMetric[] = [];
      for (let i = 0; i < sectionCount; i++) {
        const sectionEl = sectionRefs.current[i];
        if (!sectionEl) {
          nextMetrics.push({ top: 0, height: 0 });
          continue;
        }
        const height = sectionEl.offsetHeight;
        nextMetrics.push({ top: sectionEl.offsetTop, height });

        const isLast = i === sectionCount - 1;
        const alignStart = isLast || height > viewportHeight;
        sectionEl.classList.toggle("items-start", alignStart);
        sectionEl.classList.toggle("items-center", !alignStart);
      }
      metricsRef.current = nextMetrics;
      applyTransforms();
    };

    const scheduleScrollUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    let resizeRaf = 0;
    const scheduleMeasure = () => {
      if (!resizeRaf) {
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          measureSections();
        });
      }
    };

    const ResizeObserverCtor = window.ResizeObserver;
    const resizeObserver = ResizeObserverCtor
      ? new ResizeObserverCtor(scheduleMeasure)
      : null;

    if (resizeObserver) {
      resizeObserver.observe(container);
      for (let i = 0; i < sectionCount; i++) {
        const el = sectionRefs.current[i];
        if (el) resizeObserver.observe(el);
      }
    }

    measureSections();
    container.addEventListener("scroll", scheduleScrollUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      container.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [sectionCount]);

  const contextValue = useMemo(() => ({ containerRef }), []);

  return (
    <ScrollContext.Provider value={contextValue}>
      <div className="relative w-full h-screen bg-black overflow-hidden">
        {showProgress && <Navigation />}

        {showScrollIndicator && showIndicator && (
          <div className="pointer-events-none fixed bottom-8 left-1/2 -translate-x-1/2 z-50 text-white text-sm flex flex-col items-center gap-2 animate-bounce">
            <span className="opacity-60">Scroll</span>
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </div>
        )}

        <div
          ref={containerRef}
          className="scroll-container-hidden-bar w-full h-full overflow-y-scroll md:snap-y md:snap-mandatory scroll-smooth"
        >
          {sections.map((section, index) => {
            const isLast = index === sectionCount - 1;
            return (
              <section
                key={index}
                ref={(el) => {
                  sectionRefs.current[index] = el;
                }}
                className={`relative ${isLast ? "min-h-0 md:snap-end items-start" : "min-h-screen md:snap-start items-center"} w-full flex justify-center overflow-x-clip`}
              >
                <div
                  ref={(el) => {
                    contentRefs.current[index] = el;
                  }}
                  className="w-full h-full transition-transform duration-300 ease-out will-change-transform"
                >
                  {section}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </ScrollContext.Provider>
  );
};

export default VerticalScrollContainer;
