import { useEffect, useMemo, useRef, useState } from "react";
import { getEvents } from "./data";
import { useScrollContainer } from "@/layouts/vertical-scroll-container/Index";
import EventControls from "./components/EventControls";
import EventTimeline from "./components/EventTimeline";
import {
  EventFilter,
  filterEvents,
  formatDate,
  getFilterDateRange,
  getTimeOptions,
  groupEventsByDate,
} from "./utils";

const HEADING_WORDS_LINE_1 = ["hit", "different", "when", "we", "come", "together,"];
const HEADING_WORDS_LINE_2 = ["You", "really", "just", "have", "to", "be", "there."];
const TOTAL_REVEAL_ITEMS = 14;

const EventsHeading = ({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement>;
}) => {
  const { containerRef } = useScrollContainer();
  const [revealedCount, setRevealedCount] = useState(0);
  const sparkleRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const container = containerRef?.current;
    const eventsSection = sectionRef.current;
    if (!container || !eventsSection) return;

    let rafId = 0;

    const updateReveal = () => {
      rafId = 0;
      const containerRect = container.getBoundingClientRect();
      const eventsRect = eventsSection.getBoundingClientRect();
      const eventsTop =
        eventsRect.top - containerRect.top + container.scrollTop;
      const viewportHeight = container.clientHeight;
      const revealRange = viewportHeight * 0.75;
      const distanceFromFullView = Math.abs(container.scrollTop - eventsTop);
      const progress = Math.min(
        1,
        Math.max(0, 1 - distanceFromFullView / Math.max(revealRange, 1)),
      );

      if (sparkleRef.current) {
        const rotation = -45 + progress * 90;
        sparkleRef.current.style.transform = `rotate(${rotation.toFixed(1)}deg)`;
        sparkleRef.current.style.color = progress >= 1 ? "#00AD66" : "#5F5F5F";
      }

      const nextCount =
        Math.floor(progress * TOTAL_REVEAL_ITEMS) + (progress > 0 ? 1 : 0);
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
  }, [containerRef, sectionRef]);

  let sequenceIndex = -1;
  const getRevealClass = () => {
    sequenceIndex += 1;
    return sequenceIndex < revealedCount ? "text-white" : "text-[#5F5F5F]";
  };

  return (
    <h2 className="text-heading-6 md:text-heading-5 !font-medium text-center mb-16 lg:max-w-[800px] max-w-[90%]">
      <span className={`transition-colors duration-500 ${getRevealClass()}`}>
        Ideas
      </span>{" "}
      <svg
        ref={sparkleRef}
        aria-hidden="true"
        className="mx-1 inline-block h-8 w-8 align-[-0.1em] transition-[transform,color] duration-500 ease-out"
        viewBox="0 0 26 26"
        fill="none"
        style={{
          color: "#5F5F5F",
          transform: "rotate(-45deg)",
        }}
      >
        <path
          d="M0 5.12305C0 5.12305 4.72094 8.50112 11.1953 6.86005C17.6696 5.21898 20.2114 -1.50981e-05 20.2114 -1.50981e-05C20.2114 -1.50981e-05 16.9275 5.1097 18.4703 11.1963C20.0131 17.2828 25.3344 20.2114 25.3344 20.2114C25.3344 20.2114 20.2785 16.9434 14.1452 18.498C8.0119 20.0527 5.12306 25.3344 5.12306 25.3344C5.12306 25.3344 8.21306 19.5933 6.83235 14.1462C5.45165 8.69907 0 5.12305 0 5.12305Z"
          fill="currentColor"
        />
      </svg>{" "}
      {HEADING_WORDS_LINE_1.map((word) => (
        <span key={word}>
          <span className={`transition-colors duration-500 ${getRevealClass()}`}>
            {word}
          </span>{" "}
        </span>
      ))}
      <br className="hidden lg:block" />{" "}
      {HEADING_WORDS_LINE_2.map((word) => (
        <span key={word}>
          <span className={`transition-colors duration-500 ${getRevealClass()}`}>
            {word}
          </span>{" "}
        </span>
      ))}
    </h2>
  );
};

const Events = () => {
  const eventsRef = useRef<HTMLElement>(null);
  const events = useMemo(() => getEvents(), []);
  const [filter, setFilter] = useState<EventFilter>("All Events");
  const [searchQuery, setSearchQuery] = useState("");

  const [timeFilter, setTimeFilter] = useState("This Week");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showDropdown) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowDropdown(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDropdown]);

  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatDate(today), [today]);
  const timeOptions = useMemo(() => getTimeOptions(today), [today]);
  const filteredEvents = useMemo(
    () => filterEvents(events, filter, searchQuery),
    [events, filter, searchQuery],
  );
  const groupedEvents = useMemo(
    () => groupEventsByDate(filteredEvents),
    [filteredEvents],
  );
  const displayDatesArr = useMemo(
    () => getFilterDateRange(timeFilter, today),
    [timeFilter, today],
  );

  return (
    <section
      id="events"
      ref={eventsRef}
      className="bg-[#0F0F0F] pt-14 md:pt-24 pb-24 md:pb-40 px-4 md:px-7 lg:px-10 text-white w-full"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Top Badge */}
        <div className="bg-[#131E19] text-primary text-body-5 px-4 py-1.5 rounded-full mb-8 font-medium tracking-wide flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary" /> Upcoming
          Events
        </div>

        {/* Isolated Scroll-Reveal Heading */}
        <EventsHeading sectionRef={eventsRef} />

        <div className="lg:max-w-[89%] max-w-[100%] w-full">
          <EventControls
            dropdownRef={dropdownRef}
            filter={filter}
            searchQuery={searchQuery}
            showDropdown={showDropdown}
            timeFilter={timeFilter}
            timeOptions={timeOptions}
            onFilterChange={setFilter}
            onSearchChange={setSearchQuery}
            onTimeFilterChange={(option) => {
              setTimeFilter(option);
              setShowDropdown(false);
            }}
            onToggleDropdown={() => setShowDropdown((isOpen) => !isOpen)}
          />

          <div className="w-full">
            <EventTimeline
              dates={displayDatesArr}
              groupedEvents={groupedEvents}
              todayISO={todayISO}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Events;
