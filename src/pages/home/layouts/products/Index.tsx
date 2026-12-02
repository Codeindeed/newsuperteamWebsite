import { useEffect, useRef } from "react";
import { PRODUCTS_DATA } from "./data";
import ProductCard from "./components/ProductCard";
import solanaProducts from "@/assets/graphics/products-stackup.svg";
import { useScrollContainer } from "@/layouts/vertical-scroll-container/Index";

const Products = () => {
  const stackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { containerRef } = useScrollContainer();

  useEffect(() => {
    const scrollContainer = containerRef?.current;
    const stackEl = stackRef.current;
    if (!scrollContainer || !stackEl) return;

    const total = PRODUCTS_DATA.length;
    let rafId = 0;

    const updateCardScales = () => {
      rafId = 0;
      const containerRect = scrollContainer.getBoundingClientRect();
      const stackRect = stackEl.getBoundingClientRect();
      const scrollRange = Math.max(stackRect.height - containerRect.height, 1);
      const scrolled = containerRect.top - stackRect.top;
      const progress = Math.min(1, Math.max(0, scrolled / scrollRange));

      for (let i = 0; i < total; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;

        const targetScale = Math.max(0.72, 1 - (total - i) * 0.04);
        const rangeStart = i / Math.max(total, 1);
        const t =
          rangeStart >= 1
            ? 1
            : Math.min(1, Math.max(0, (progress - rangeStart) / (1 - rangeStart)));
        const scale = 1 + (targetScale - 1) * t;
        cardEl.style.transform = `scale(${scale.toFixed(4)})`;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateCardScales);
      }
    };

    updateCardScales();
    scrollContainer.addEventListener("scroll", scheduleUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      scrollContainer.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [containerRef]);

  return (
    <section
      id="products"
      className="bg-grey-100 pt-10 md:pt-[10vh] md:pb-[15vh] lg:pt-10 lg:pb-[20vh] px-4 md:px-[1vw] lg:px-[8vw] text-white w-full relative"
    >
      <div className="mx-auto max-w-[93%] md:max-w-[90%] flex flex-col lg:flex-row justify-between mb-14 md:mb-28 lg:mb-10 lg:items-center lg:gap-12 gap-5">
        {/* Left header text */}
        <div className="w-full lg:w-[60%] shrink-0">
          <h2 className="text-heading-5 text-[28px] md:text-heading-4 !font-medium">
            We produce{" "}
            <img
              src={solanaProducts}
              alt=""
              width={98}
              height={41}
              loading="lazy"
              decoding="async"
              className="inline"
            />
            <br />
            Solana's top Products <br />
            <span className="text-[#5F5F5F]">in Africa</span>
          </h2>
        </div>
        {/* Right sub-text */}
        <div className="w-full md:w-[70%] lg:w-[29%]">
          <p className="text-[#525252] text-body-4 md:text-body-3 md:leading-7 leading-[26px]">
            We've helped teams from around Africa bridge to Solana, get grants,
            raise money and hire talents within the Community.
          </p>
        </div>
      </div>

      {/* Stack Container */}
      <div className="mx-auto relative flex flex-col w-full pb-[16vh] md:pb-[10vh]">
        <div className="relative">
          <div
            ref={stackRef}
            className="relative flex w-full flex-col items-center justify-center"
          >
            {PRODUCTS_DATA.map((product, i) => (
              <div
                key={product.id}
                className="sticky top-[10vh] flex items-center justify-center w-full mb-[10vh]"
                style={{
                  top: `calc(10vh + ${i * 25}px)`,
                }}
              >
                <div
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="relative flex w-full origin-top flex-col overflow-hidden rounded-[16px] will-change-transform"
                >
                  <div className="w-full bg-[#0F0F0F] rounded-[16px] shadow-2xl">
                    <ProductCard product={product} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Products;
