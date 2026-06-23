"use client";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  
  // Elements for animation
  const stage2Ref = useRef<HTMLDivElement>(null);
  const stage6Ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  
  const wordsRef = useRef<(HTMLHeadingElement | null)[]>([]);
  const floatersRef = useRef<(HTMLDivElement | null)[]>([]);
  
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const sequenceRef = useRef({ frame: 0 });
  const [loaded, setLoaded] = useState(false);

  // Constants
  const frameCount = 81;
  const pad = (num: number) => num.toString().padStart(3, '0');
  const imagePath = (index: number) => `/assets/hero/frame_${pad(index)}.png`;

  useEffect(() => {
    // 1. Canvas Setup
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    
    if (canvas && context) {
      let totalLoaded = 0;
      for (let i = 1; i <= frameCount; i++) {
        const img = new globalThis.Image();
        img.src = imagePath(i);
        img.onload = () => {
          totalLoaded++;
          if (totalLoaded === frameCount) setLoaded(true);
        };
        img.onerror = () => { totalLoaded++; };
        imagesRef.current[i - 1] = img;
      }

      const render = (frameIndex: number) => {
        if (!imagesRef.current[frameIndex]) return;
        const currentImg = imagesRef.current[frameIndex];
        if (!currentImg.complete || currentImg.naturalWidth === 0) return;
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const scale = Math.max(canvas.width / currentImg.naturalWidth, canvas.height / currentImg.naturalHeight);
        const x = canvas.width / 2 - (currentImg.naturalWidth / 2) * scale;
        const y = canvas.height / 2 - (currentImg.naturalHeight / 2) * scale;
        
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(currentImg, x, y, currentImg.naturalWidth * scale, currentImg.naturalHeight * scale);
      };

      // Set initial render
      gsap.ticker.add(() => {
        if (sequenceRef.current.frame === 0 && imagesRef.current[0]?.complete) {
          render(0);
        }
      });
      
      const handleResize = () => render(Math.round(sequenceRef.current.frame));
      window.addEventListener("resize", handleResize);
    }

    // 2. GSAP Timeline
    // We use a large amount of scroll distance (e.g. 8000px) to make the scrub smooth and slow.
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=8000",
        scrub: 1,
        pin: pinRef.current,
        anticipatePin: 1,
      }
    });

    // Total theoretical duration units = 100
    
    // STAGE 1: 0-10% (MARITIME VENTURE STUDIO fades in and out)
    tl.fromTo(stage2Ref.current, { autoAlpha: 0, scale: 0.95 }, { autoAlpha: 1, scale: 1, duration: 4 }, 0);
    tl.to(stage2Ref.current, { autoAlpha: 0, scale: 1.05, duration: 4 }, 6);

    // STAGE 2 & 3 Combined: 12-62% (Canvas scrubs while words appear one by one)
    tl.fromTo(canvasContainerRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, 8);
    tl.to(sequenceRef.current, {
      frame: frameCount - 1,
      ease: "none",
      duration: 50, // from 12 to 62
      onUpdate: () => {
        if (canvasRef.current) {
          const context = canvasRef.current.getContext("2d");
          if (!context) return;
          const canvas = canvasRef.current;
          const frameIndex = Math.round(sequenceRef.current.frame);
          const currentImg = imagesRef.current[frameIndex];
          if (currentImg && currentImg.complete && currentImg.naturalWidth > 0) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const scale = Math.max(canvas.width / currentImg.naturalWidth, canvas.height / currentImg.naturalHeight);
            const x = canvas.width / 2 - (currentImg.naturalWidth / 2) * scale;
            const y = canvas.height / 2 - (currentImg.naturalHeight / 2) * scale;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(currentImg, x, y, currentImg.naturalWidth * scale, currentImg.naturalHeight * scale);
          }
        }
      }
    }, 12);

    const words = wordsRef.current;
    if (words.length === 5) {
      words.forEach((word, i) => {
        // Space them out evenly over the 50 duration (12 to 62)
        // Each word gets 10 duration units total (2 in, 6 hold, 2 out)
        const start = 12 + (i * 10);
        tl.fromTo(word, { autoAlpha: 0, scale: 1.2, filter: "blur(10px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 2 }, start);
        tl.to(word, { autoAlpha: 0, scale: 0.9, filter: "blur(10px)", duration: 2 }, start + 8);
      });
    }

    // STAGE 4: 62-77% (Floating Keywords)
    const floaters = floatersRef.current;
    if (floaters.length === 4) {
      floaters.forEach((el, i) => {
        const start = 62 + (i * 3);
        tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 2, ease: "power2.out" }, start);
      });
      tl.to(floaters, { autoAlpha: 0, y: -50, duration: 3, stagger: 0.1 }, 77);
    }

    // STAGE 5: 80-92% (Final Hero Reveal)
    tl.fromTo(stage6Ref.current, { autoAlpha: 0, y: 100 }, { autoAlpha: 1, y: 0, duration: 5, ease: "power3.out" }, 80);
    
    // Buffer to ensure timeline exactly matches 100 units
    tl.to({}, { duration: 8 }, 92);

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
      window.removeEventListener("resize", () => {});
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full relative cinematic-bg">
      <div ref={pinRef} className="w-full h-screen relative overflow-hidden">
        
        {/* Stage 1: Ambient Particles */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-sky-base/10 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-sky-light/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Stage 2: Maritime Venture Studio */}
        <div ref={stage2Ref} className="absolute inset-0 z-10 flex items-center justify-center opacity-0 invisible px-4">
          <h2 className="font-display text-[16px] md:text-[20px] tracking-[0.5em] text-t2 font-medium text-center">
            MARITIME VENTURE STUDIO
          </h2>
        </div>

        {/* Stage 3: Words */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          {["Building Maritime Systems", "Green.", "Autonomous.", "Resilient.", "Future-Ready."].map((word, i) => (
            <h1 
              key={i} 
              ref={el => { wordsRef.current[i] = el; }} 
              className="absolute w-full px-6 font-display text-4xl md:text-6xl lg:text-8xl font-bold text-white text-center text-glow opacity-0 invisible"
            >
              {word}
            </h1>
          ))}
        </div>

        {/* Stage 4: Canvas */}
        <div ref={canvasContainerRef} className="absolute inset-0 z-10 w-full h-full opacity-0 invisible">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />
        </div>

        {/* Stage 5: Floating Keywords */}
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          <div className="relative w-full max-w-4xl h-[60vh]">
            <div ref={el => { floatersRef.current[0] = el; }} className="absolute top-[10%] left-[5%] md:left-[10%] glassmorphism px-6 py-3 md:px-8 md:py-4 rounded-full blue-glow opacity-0 invisible">
              <span className="font-display text-lg md:text-2xl font-bold text-white text-glow">Green</span>
            </div>
            <div ref={el => { floatersRef.current[1] = el; }} className="absolute bottom-[20%] left-[5%] md:left-[20%] glassmorphism px-6 py-3 md:px-8 md:py-4 rounded-full blue-glow opacity-0 invisible">
              <span className="font-display text-lg md:text-2xl font-bold text-white text-glow">Autonomous</span>
            </div>
            <div ref={el => { floatersRef.current[2] = el; }} className="absolute top-[30%] right-[5%] md:right-[10%] glassmorphism px-6 py-3 md:px-8 md:py-4 rounded-full blue-glow opacity-0 invisible">
              <span className="font-display text-lg md:text-2xl font-bold text-white text-glow">Resilient</span>
            </div>
            <div ref={el => { floatersRef.current[3] = el; }} className="absolute bottom-[10%] right-[5%] md:right-[20%] glassmorphism px-6 py-3 md:px-8 md:py-4 rounded-full blue-glow opacity-0 invisible">
              <span className="font-display text-lg md:text-2xl font-bold text-white text-glow">Future-Ready</span>
            </div>
          </div>
        </div>

        {/* Stage 5: Final Hero Reveal - Corporate Design */}
        <div ref={stage6Ref} className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-bg-deep/60 backdrop-blur-[2px] opacity-0 invisible px-6 text-center">
          
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-t1 mb-6">
            UMINATO
          </h1>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="h-[1px] w-8 md:w-16 bg-gradient-to-r from-transparent to-sky-base"></div>
            <h2 className="font-display text-xs md:text-sm tracking-[0.2em] text-sky-base font-semibold uppercase">
              Maritime Venture Studio
            </h2>
            <div className="h-[1px] w-8 md:w-16 bg-gradient-to-l from-transparent to-sky-base"></div>
          </div>
          
          <p className="text-lg md:text-2xl text-t2 font-body max-w-3xl leading-relaxed mb-16">
            Building Maritime Systems Green, Autonomous, Resilient, and Future-Ready Talents.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6 mb-16 max-w-5xl w-full text-sm md:text-base text-t3 font-body text-left mx-auto">
            {[
              "Across Ports & Terminals",
              "Shipping & Maritime Transport",
              "Inland Waterways",
              "Coastal Communities & Ecosystems",
              "Shipbuilding & Allied Industries",
              "Maritime Defence"
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 justify-center sm:justify-start">
                <div className="w-1.5 h-1.5 rounded-full bg-sky-base flex-shrink-0"></div>
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pointer-events-auto">
            <button className="bg-sky-base text-t-inv px-8 py-3.5 rounded-md font-body font-medium text-[15px] hover:bg-sky-light hover:-translate-y-[1px] hover:shadow-[0_0_28px_rgba(74,184,232,0.22)] transition-all duration-200">
              Explore Projects
            </button>
            <button className="bg-transparent border border-sky-base text-sky-base px-8 py-3.5 rounded-md font-body font-medium text-[15px] hover:bg-[rgba(74,184,232,0.1)] hover:shadow-[0_0_16px_rgba(74,184,232,0.15)] transition-all duration-200">
              Partner With Us
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
