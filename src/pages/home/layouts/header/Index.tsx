import Button from "@/components/button/Index";
import { mapImg, solanaLogoGif } from "@/data/images/Index";

const Header = () => {
  return (
    <div
      id="home"
      className="relative w-full h-screen flex justify-center items-center"
    >
      <div className="lg:mt-[7vh]">
        <h1 className="md:text-heading-3 text-heading-5 !font-medium text-white text-center">
          <span className="flex items-center gap-2 justify-center">
            Leading{" "}
            <video
              src={solanaLogoGif}
              className="inline-block h-[0.9em] w-[1.2em] rounded-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Solana"
            />
            Solana’s
          </span>
          Growth in Nigeria!
        </h1>
        <p className="text-body-4 leading-[1.4] text-center mt-2 md:mt-4 text-[#525252] max-w-[300px] md:max-w-[400px] mx-auto">
          We are building the Solana ecosystem in Africa through innovative
          projects and community building.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button type="primary" to="https://superteam.fun/earn/">
            Start Earning
          </Button>
          <Button type="secondary" to="https://x.com/SuperteamNG">
            Join the Community
          </Button>
        </div>
        <img
          src={mapImg}
          alt="Solana community presence map highlighting Nigeria"
          width={1056}
          height={343}
          fetchPriority="high"
          decoding="async"
          className="block mx-auto md:mt-16 mt-20 max-w-full h-auto cursor-grab active:cursor-grabbing animate-hero-map"
        />
      </div>
    </div>
  );
};

export default Header;
