import { useState } from "react";
import { galleryImages } from "@/data/images/Index";
import Button from "@/components/button/Index";

const Gallery = () => {
  const [images, setImages] = useState(() => galleryImages.slice(0, 8));
  const [shuffleCount, setShuffleCount] = useState(0);

  const shuffleGallery = () => {
    setImages((prev) => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
    setShuffleCount((count) => count + 1);
  };

  return (
    <div
      id="gallery"
      className="w-full px-4 md:px-[5vw] lg:px-[14vw] pb-40 pt-8 scroll-smooth"
    >
      <div className="max-w-[1200px] mx-auto flex flex-col gap-4 lg:gap-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={shuffleGallery}
            aria-label="Shuffle gallery photos"
            className="w-10 h-10 bg-[#1A1A1A] rounded-full flex items-center justify-center text-white hover:bg-[#333] active:scale-95 transition-[background-color,transform] duration-200"
          >
            <svg
              className="w-5 h-5 transition-transform duration-300"
              style={{ transform: `rotate(${shuffleCount * 180}deg)` }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
          </button>
          <Button type="primary" to="/gallery">
            See More
          </Button>
        </div>
        {/* Masonry Grid */}
        <div>
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 py-10">
            {images.map((img, i) => (
              <div
                key={img}
                className="relative mb-4 w-full h-[300px] break-inside-avoid rounded-2xl overflow-hidden group bg-[#111]"
              >
                <img
                  src={img}
                  alt={`SuperteamNG community moment ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full rounded-[inherit] object-center object-cover transition-transform duration-500 will-change-transform group-hover:scale-110"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
