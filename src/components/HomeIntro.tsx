import React from 'react';

export default function HomeIntro() {
  return (
    <section className="py-24 relative overflow-hidden bg-transparent">
      <div className="max-w-[1220px] mx-auto px-7 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-display text-[11px] font-bold tracking-[0.2em] text-sky-base uppercase mb-6">
            Introduction
          </p>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-t1 mb-8 leading-tight">
            Accelerating Maritime Transformation
          </h2>
          <p className="text-lg md:text-xl text-t2 font-body leading-relaxed mb-16">
            UMINATO is a maritime venture studio focused on researching, building, and scaling technologies, ventures, and partnerships that address the future of maritime systems.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center mt-12 pt-12 border-t border-bd-subtle">
            <div>
              <div className="w-12 h-12 rounded-full bg-sky-glow flex items-center justify-center mx-auto mb-6">
                <span className="text-sky-base font-bold">01</span>
              </div>
              <h3 className="font-display text-lg font-bold text-t1 mb-3">Discover &amp; Validate</h3>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-sky-glow flex items-center justify-center mx-auto mb-6">
                <span className="text-sky-base font-bold">02</span>
              </div>
              <h3 className="font-display text-lg font-bold text-t1 mb-3">Build &amp; Venture</h3>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-sky-glow flex items-center justify-center mx-auto mb-6">
                <span className="text-sky-base font-bold">03</span>
              </div>
              <h3 className="font-display text-lg font-bold text-t1 mb-3">Scale &amp; Sustain</h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
