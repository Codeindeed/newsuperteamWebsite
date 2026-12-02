import { CSSProperties } from "react";
import { productImages, solanaLogo } from "@/data/images/Index";

const orbitItems = productImages.map((img, i) => {
  const angle = (i * 360) / productImages.length;
  const radius = 80;
  const x = Math.cos((angle * Math.PI) / 180) * radius;
  const y = Math.sin((angle * Math.PI) / 180) * radius;
  return { img, x, y };
});

const ProductsCard = () => {
  return (
    <div className="bg-[#0F0F0F] rounded-2xl h-full flex flex-col justify-between relative overflow-hidden">
      <div className="flex items-center justify-center mt-[12vh] mb-[12vh] md:mt-[10vh] md:mb-[10vh] lg:mb-0 lg:mt-28">
        {/* Central Solana Logo with ripple effect */}
        <div className="relative z-10">
          <div className="absolute inset-0 bg-[#00AD66]/10 rounded-full blur-xl transform scale-150" />
          <div className="w-11 h-11 bg-[#1A1A1A] rounded-full flex items-center justify-center border border-[#333]">
            <img
              src={solanaLogo}
              alt="Solana"
              width={32}
              height={32}
              loading="lazy"
              decoding="async"
              className="w-8 h-8"
            />
          </div>
        </div>

        {/* Product Icons arranged in a circle with GPU-composited CSS rotation */}
        <div className="absolute flex items-center justify-center animate-orbit">
          {orbitItems.map(({ img, x, y }, i) => (
            <div
              key={i}
              className="absolute w-10 h-10 bg-[#1A1A1A] rounded-full flex items-center justify-center border border-[#333] overflow-hidden animate-orbit-item"
              style={
                {
                  "--orbit-x": `${x.toFixed(2)}px`,
                  "--orbit-y": `${y.toFixed(2)}px`,
                } as CSSProperties
              }
            >
              <img
                src={img}
                alt={`Solana product ${i + 1}`}
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 rounded-full object-cover grayscale hover:grayscale-0 hover:scale-110 transition-[filter,transform] duration-300 cursor-pointer"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="-mt-4 text-heading-7 md:text-heading-6 md:!text-[25px] !font-medium p-6">
        <div className="text-white">200+ Products</div>
        <div className="text-[#5F5F5F]">built on Solana</div>
      </div>
    </div>
  );
};

export default ProductsCard;
