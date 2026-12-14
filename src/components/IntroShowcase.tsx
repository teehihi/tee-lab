import { lazy, useState, useEffect } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

import { DecorativeScene } from "./DecorativeScene";
import { MacbookLoader } from "./MacbookLoader";

const SKIP_INTRO_AFTER_MS = 2200;

const Iphone3DModel = lazy(() =>
  import("./Iphone3DModel").then(({ Iphone3DModel }) => ({ default: Iphone3DModel }))
);

interface IntroShowcaseProps {
  onEnterPortfolio: () => void;
  onMidTransition?: () => void;
}

export function IntroShowcase({ onEnterPortfolio, onMidTransition }: IntroShowcaseProps) {
  const [isSlidingUp, setIsSlidingUp] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [canSkipIntro, setCanSkipIntro] = useState(false);
  const showLoader = !isModelLoaded;

  // Keep the original loader visible; offer direct entry if 3D is slow or unavailable.
  useEffect(() => {
    if (isModelLoaded) return;
    const timer = window.setTimeout(() => setCanSkipIntro(true), SKIP_INTRO_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [isModelLoaded]);

  // Lock body scroll while Intro Showcase is active and ensure scroll is reset to top Hero section
  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handleStartTransition = () => {
    if (isSlidingUp || (showLoader && !canSkipIntro)) return;

    // Reset window scroll position to top Hero section
    window.scrollTo({ top: 0, behavior: "instant" });

    // Phase 1 (t = 0ms): Start 3D spinning cross-fade blend transition
    setIsSlidingUp(true);

    // Phase 2 (t = 300ms): Trigger portfolio hero section cross-fade in
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      onMidTransition?.();
    }, 300);

    // Phase 3 (t = 1600ms): Intro showcase fully dissolved into portfolio, unmount cleanly
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.body.style.overflow = "";
      onEnterPortfolio();
    }, 1600);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#07070a] text-white select-none transition-all duration-[1600ms] cubic-bezier(0.16,1,0.3,1) transform ${
        isSlidingUp
          ? "opacity-0 -translate-y-[25vh] pointer-events-none"
          : "opacity-100 translate-y-0"
      }`}
    >
      <div
        aria-hidden={!showLoader}
        className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#07070a] transition-opacity duration-700 motion-reduce:transition-none ${showLoader ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <img src="/bgintro.avif" alt="" className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none" />
        {showLoader && (
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div role="status"><MacbookLoader /></div>
            {canSkipIntro && !isSlidingUp && (
              <button type="button" onClick={handleStartTransition} className="group relative z-30 inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white text-black font-semibold text-sm transition-all duration-300 hover:bg-emerald-400 hover:text-black hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] cursor-pointer active:scale-95">
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Background Images Layer (Cross-fades & floats gently) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Base Background: Fill screen */}
        <img
          src="/bgintro.avif"
          alt="Intro Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Bottom-Aligned Overlay Background Loop */}
        <div className="absolute inset-x-0 bottom-[-2%] flex items-end justify-center pointer-events-none">
          <img
            src="/bgintro2.avif"
            alt="Intro Bottom Graphic"
            className="w-[82%] max-w-[1050px] h-auto object-contain pointer-events-none select-none opacity-95"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 pt-6 sm:pt-10 max-w-5xl mx-auto w-full">
        {/* Hero Title & Subtitle (Cross-fades & slides up gently) */}
        <div
          className={`relative z-30 transition-all duration-[1200ms] cubic-bezier(0.16,1,0.3,1) transform ${
            isSlidingUp ? "opacity-0 -translate-y-[35vh] scale-95" : "opacity-100 translate-y-0 scale-100"
          }`}
        >
          {/* 1. Main Title ("Ideas Into Software.") */}
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-none mb-4 sm:mb-6"
          >
            Ideas Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Software.</span>
          </h1>

          {/* 2. Subtitle Description */}
          <p
            className="max-w-2xl mx-auto text-sm sm:text-base text-white/70 font-normal leading-relaxed mb-8 px-4"
          >
            Exploring the intersection of software engineering, artificial intelligence, and thoughtful product design through projects built for real users.
          </p>

          {/* 3. CTA Interactive Button */}
          <div
            className="flex items-center justify-center gap-4 relative z-30"
          >
            <button
              onClick={handleStartTransition}
              disabled={showLoader}
              className="group relative z-30 inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white text-black font-semibold text-sm transition-all duration-300 hover:bg-emerald-400 hover:text-black hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] cursor-pointer active:scale-95"
            >
              <span>Explore Portfolio</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* 3D iPhone 17 Pro Max Canvas Container & Tech Bubbles (Stays centered & spins in clear view) */}
        <div
          className={`w-full max-w-4xl relative z-10 -mt-2 sm:-mt-4 flex items-center justify-center transition-all duration-[1600ms] cubic-bezier(0.16,1,0.3,1) transform ${
            isSlidingUp ? "opacity-0 -translate-y-[20vh] scale-105" : "opacity-100 translate-y-0 scale-100"
          }`}
        >
          {/* 1. React Bubble (Top Left - Smooth Fade/Slide) */}
          <div
            className={`absolute top-[18%] left-[14%] sm:left-[19%] md:left-[22%] z-20 pointer-events-none transition-all duration-1000 ease-out transform ${
              isModelLoaded
                ? "opacity-100 translate-y-0 scale-100 delay-100"
                : "opacity-0 translate-y-10 scale-90"
            }`}
          >
            <img
              src="/reactBubble.webp"
              alt="React Bubble"
              className="w-18 sm:w-26 md:w-28 h-auto object-contain select-none filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] animate-float-bubble-1"
            />
          </div>

          {/* 2. Node.js Bubble (Middle-Lower Left - Smooth Fade/Slide) */}
          <div
            className={`absolute top-[48%] left-[10%] sm:left-[14%] md:left-[17%] z-20 pointer-events-none transition-all duration-1000 ease-out transform ${
              isModelLoaded
                ? "opacity-100 translate-y-0 scale-100 delay-300"
                : "opacity-0 translate-y-10 scale-90"
            }`}
          >
            <img
              src="/nodejsBubble.webp"
              alt="NodeJS Bubble"
              className="w-18 sm:w-26 md:w-28 h-auto object-contain select-none filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] animate-float-bubble-2"
            />
          </div>

          {/* 3. Python Bubble (Top Right - Smooth Fade/Slide) */}
          <div
            className={`absolute top-[20%] right-[14%] sm:right-[19%] md:right-[22%] z-20 pointer-events-none transition-all duration-1000 ease-out transform ${
              isModelLoaded
                ? "opacity-100 translate-y-0 scale-100 delay-200"
                : "opacity-0 translate-y-10 scale-90"
            }`}
          >
            <img
              src="/pythonBubble.webp"
              alt="Python Bubble"
              className="w-18 sm:w-26 md:w-28 h-auto object-contain select-none filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] animate-float-bubble-3"
            />
          </div>

          {/* 4. DB Bubble (Middle-Lower Right - Smooth Fade/Slide) */}
          <div
            className={`absolute top-[50%] right-[10%] sm:right-[14%] md:right-[17%] z-20 pointer-events-none transition-all duration-1000 ease-out transform ${
              isModelLoaded
                ? "opacity-100 translate-y-0 scale-100 delay-400"
                : "opacity-0 translate-y-10 scale-90"
            }`}
          >
            <img
              src="/dbBubble.webp"
              alt="DB Bubble"
              className="w-18 sm:w-26 md:w-28 h-auto object-contain select-none filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] animate-float-bubble-4"
            />
          </div>

          <div className="relative w-full h-[520px] sm:h-[600px] lg:h-[680px]">
            {(isModelLoaded || !isSlidingUp) && (
              <DecorativeScene>
                <Iphone3DModel
                  screenImage="/phone-screen.webp"
                  isZoomedIn={isSlidingUp}
                  onModelLoaded={() => setIsModelLoaded(true)}
                  className="w-full"
                />
              </DecorativeScene>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Scroll Cue Indicator */}
      <footer className="relative z-20 pb-6 text-center">
        <button
          onClick={handleStartTransition}
              disabled={showLoader}
          className={`inline-flex flex-col items-center gap-1.5 text-xs text-white/40 hover:text-white/80 transition-all duration-500 cursor-pointer ${
            isSlidingUp ? "opacity-0 -translate-y-8" : "opacity-100 translate-y-0"
          }`}
        >
          <span>Click to launch experience</span>
          <ChevronDown className="w-4 h-4 animate-bounce text-emerald-400" />
        </button>
      </footer>
    </div>
  );
}
