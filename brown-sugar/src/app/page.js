import BackgroundVideo from "@/components/landing/BackgroundVideo";
import BrandHeader from "@/components/landing/BrandHeader";
import Campaign from "@/components/landing/Campaign";

export default function HomePage() {
  return (
    <div className="stage">
      {/* Plays once, then freezes at 6.6 s: facade lit, before the lights go off */}
      <BackgroundVideo src="/media/brown-sugar-bg.mp4" freezeAt={6.6} />
      <main className="stage__content">
        <BrandHeader />
        <Campaign />
      </main>
    </div>
  );
}