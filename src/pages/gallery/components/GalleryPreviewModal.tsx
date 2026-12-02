import { createPortal } from "react-dom";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi";
import { GalleryMedia } from "../data";

interface GalleryPreviewModalProps {
  activePreview: GalleryMedia;
  activePreviewIndex: number;
  totalCount: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

const GalleryPreviewModal = ({
  activePreview,
  activePreviewIndex,
  totalCount,
  onClose,
  onNext,
  onPrevious,
}: GalleryPreviewModalProps) => {
  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden px-4 py-10"
      style={{
        backgroundColor: "#0F0F0FE5",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Gallery preview"
      onClick={onClose}
      onWheel={(event) => event.preventDefault()}
      onTouchMove={(event) => event.preventDefault()}
    >
      <div className="absolute top-5 right-5 md:top-7 md:right-8 z-[2] flex items-center gap-3">
        <span className="rounded-full bg-black/60 border border-white/15 backdrop-blur-md px-3.5 py-2 text-body-6 text-white/85 tabular-nums">
          {activePreviewIndex + 1} / {totalCount}
        </span>
        <button
          type="button"
          aria-label="Close preview"
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-white text-lg transition-colors duration-300 hover:bg-black/80"
        >
          &times;
        </button>
      </div>

      <button
        type="button"
        aria-label="Previous image"
        onClick={(event) => {
          event.stopPropagation();
          onPrevious();
        }}
        className="absolute left-4 md:left-8 z-[2] flex h-12 w-12 items-center justify-center rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-white transition-colors duration-300 hover:bg-black/80"
      >
        <HiOutlineChevronLeft className="text-[28px]" />
      </button>

      <div
        className="relative z-[1] flex max-h-[82vh] max-w-[92vw] items-center justify-center overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {activePreview.type === "video" ? (
          <video
            src={activePreview.src}
            controls
            autoPlay
            className="max-h-[82vh] max-w-[92vw] object-contain rounded-lg"
          />
        ) : (
          <img
            src={activePreview.src}
            alt={`SuperteamNG gallery preview ${activePreviewIndex + 1}`}
            decoding="async"
            className="max-h-[82vh] max-w-[92vw] object-contain rounded-lg"
          />
        )}
      </div>

      <button
        type="button"
        aria-label="Next image"
        onClick={(event) => {
          event.stopPropagation();
          onNext();
        }}
        className="absolute right-4 md:right-8 z-[2] flex h-12 w-12 items-center justify-center rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-white transition-colors duration-300 hover:bg-black/80"
      >
        <HiOutlineChevronRight className="text-[28px]" />
      </button>
    </div>,
    document.body,
  );
};

export default GalleryPreviewModal;
