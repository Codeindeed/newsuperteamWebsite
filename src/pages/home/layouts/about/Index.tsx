import { harrisonImg, nzubeImg } from "@/data/images/Index";
import { useScrollContainer } from "@/layouts/vertical-scroll-container/Index";
import { useEffect, useRef, useState } from "react";

const TOTAL_REVEAL_ITEMS = 52;

const About = () => {
  const aboutRef = useRef<HTMLDivElement>(null);
  const { containerRef } = useScrollContainer();
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    const container = containerRef?.current;
    const about = aboutRef.current;
    if (!container || !about) return;

    let rafId = 0;

    const updateReveal = () => {
      rafId = 0;
      const containerRect = container.getBoundingClientRect();
      const aboutRect = about.getBoundingClientRect();
      const aboutTop = aboutRect.top - containerRect.top + container.scrollTop;
      const viewportHeight = container.clientHeight;
      const revealRange = viewportHeight * 0.75;
      const distanceFromFullView = Math.abs(container.scrollTop - aboutTop);
      const progress = Math.min(
        1,
        Math.max(0, 1 - distanceFromFullView / Math.max(revealRange, 1)),
      );
      const nextCount = Math.floor(progress * TOTAL_REVEAL_ITEMS) + (progress > 0 ? 1 : 0);
      const clamped = Math.min(TOTAL_REVEAL_ITEMS, Math.max(0, nextCount));
      setRevealedCount((prev) => (prev === clamped ? prev : clamped));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateReveal);
      }
    };

    updateReveal();
    container.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      container.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [containerRef]);

  let sequenceIndex = -1;
  const getRevealClass = () => {
    sequenceIndex += 1;
    return sequenceIndex < revealedCount ? "text-white" : "text-[#5F5F5F]";
  };

  const getImageRevealClass = () => {
    sequenceIndex += 1;
    return sequenceIndex < revealedCount ? "grayscale-0" : "grayscale";
  };

  return (
    <div
      id="about"
      ref={aboutRef}
      className="relative w-full h-screen bg-black flex items-center justify-center px-8 pb-36 pt-5 md:pb-40"
    >
      <div className="max-w-[850px] mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-20">
        <div className="lg:col-span-3">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#1A1A1A] border border-[#333] text-[#aaa] text-body-5 font-medium">
            About Us
          </span>
        </div>
        <div className="lg:col-span-9">
          <div className="md:text-heading-6 text-heading-7 md:leading-[1.4] leading-[1.5] !text-[25px] !font-medium text-[#5F5F5F]">
            {["Founded", "in", "June", "2023", "by"].map((word, idx) => (
              <span key={idx}>
                <span
                  className={`transition-colors duration-500 ${getRevealClass()}`}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
            <a
              href="https://x.com/NzubeEzudo"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current decoration-1 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span
                className={`transition-colors duration-500 ${getRevealClass()}`}
              >
                Nzube
              </span>{" "}
              <span
                className={`transition-colors duration-500 ${getRevealClass()}`}
              >
                Ezudo
              </span>
            </a>{" "}
            <img
              src={nzubeImg}
              alt="Nzube Ezudo"
              width={64}
              height={31}
              loading="lazy"
              decoding="async"
              className={`mx-1 inline-block h-7 w-16 rounded-2xl overflow-hidden object-cover cursor-pointer filter hover:grayscale-0 transition-[filter] duration-700 ${getImageRevealClass()}`}
            />{" "}
            <span
              className={`transition-colors duration-500 ${getRevealClass()}`}
            >
              and
            </span>{" "}
            <a
              href="https://x.com/Harri_obi"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-current decoration-1 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span
                className={`transition-colors duration-500 ${getRevealClass()}`}
              >
                Harrison
              </span>{" "}
              <span
                className={`transition-colors duration-500 ${getRevealClass()}`}
              >
                Obiefule
              </span>
            </a>{" "}
            <img
              src={harrisonImg}
              alt="Harrison Obiefule"
              width={64}
              height={31}
              loading="lazy"
              decoding="async"
              className={`mx-1 inline-block h-7 w-16 rounded-2xl overflow-hidden object-cover cursor-pointer filter hover:grayscale-0 transition-[filter] duration-700 ${getImageRevealClass()}`}
            />{" "}
            {[
              "SuperteamNG",
              "has",
              "grown",
              "into",
              "a",
              "38-member",
              "team.",
              "In",
              "a",
              "year,",
              "members",
              "built",
              "80+",
              "projects,",
              "winning",
              "hackathons",
              "like",
              "Renaissance,",
              "Hyperdrive,",
              "cHack,",
              "and",
              "Radar.",
            ].map((word, idx) => (
              <span key={`p1-${idx}`}>
                <span
                  className={`transition-colors duration-500 ${getRevealClass()}`}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
            <br />
            <br />{" "}
            {[
              "The",
              "team",
              "runs",
              "five",
              "open",
              "guilds",
              "for",
              "Developers,",
              "Designers,",
              "Writers,",
              "Content",
              "Creators",
              "and",
              "Founders,",
              "fostering",
              "collaboration",
              "and",
              "growth.",
            ].map((word, idx) => (
              <span key={`p2-${idx}`}>
                <span
                  className={`transition-colors duration-500 ${getRevealClass()}`}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
