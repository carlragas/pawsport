"use client";
import React, { useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import { PawPrint, Syringe, Shield } from "lucide-react";

export const PassportScroll = ({
  titleComponent,
}: {
  titleComponent: string | React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Cover rotates open from 0 to -180 degrees (like opening a book from right to left)
  const coverRotate = useTransform(scrollYProgress, [0.1, 0.45], [0, -160]);
  // Slight scale effect on the whole book
  const bookScale = useTransform(scrollYProgress, [0, 0.3], [0.9, 1]);
  // Inside content fades in as cover opens
  const insideOpacity = useTransform(scrollYProgress, [0.15, 0.4], [0, 1]);
  // Title moves up slightly as scroll progresses
  const titleY = useTransform(scrollYProgress, [0, 0.3], [0, -20]);

  return (
    <div
      ref={containerRef}
      className="h-[200vh] relative"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center pt-16 md:pt-24 overflow-hidden">
        {/* Title above the passport */}
        <motion.div
          style={{ y: titleY }}
          className="max-w-5xl mx-auto text-center mb-10 md:mb-14 px-4"
        >
          {titleComponent}
        </motion.div>

        {/* Passport Book */}
        <motion.div
          style={{ scale: bookScale }}
          className="relative w-[320px] h-[420px] md:w-[420px] md:h-[560px]"
          // 3D perspective for the book
        >
          <div
            className="relative w-full h-full"
            style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
          >
            {/* ── Page Stack (Depth) ── */}
            <div 
              className="absolute top-[2px] bottom-[2px] right-[-3px] left-0 rounded-r-2xl border-y border-r border-[#d4c9b0]/50"
              style={{ background: "repeating-linear-gradient(to bottom, #fdfbf7, #fdfbf7 2px, #e8e0d0 3px)", transform: "translateZ(-2px)" }}
            />
            <div 
              className="absolute top-[5px] bottom-[5px] right-[-6px] left-0 rounded-r-2xl border-y border-r border-[#d4c9b0]/50"
              style={{ background: "repeating-linear-gradient(to bottom, #fdfbf7, #fdfbf7 2px, #e8e0d0 3px)", transform: "translateZ(-4px)" }}
            />
            <div 
              className="absolute top-[8px] bottom-[8px] right-[-9px] left-0 rounded-r-2xl border-y border-r border-[#d4c9b0]/50"
              style={{
                background: "repeating-linear-gradient(to bottom, #fdfbf7, #fdfbf7 2px, #e8e0d0 3px)",
                boxShadow: "10px 10px 30px rgba(0,0,0,0.3)",
                transform: "translateZ(-6px)"
              }}
            />

            {/* ── Inside Pages (always behind cover) ── */}
            <div
              className="absolute inset-0 rounded-r-2xl rounded-l-sm overflow-hidden"
              style={{
                background:
                  "linear-gradient(135deg, #f5f0e8 0%, #ede6d6 40%, #f0ead8 100%)",
                boxShadow: "inset 2px 0 8px rgba(0,0,0,0.1), inset -2px 0 4px rgba(255,255,255,0.5)",
                transform: "translateZ(0px)",
              }}
            >
              {/* Spine shadow on the left */}
              <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-black/15 to-transparent z-20" />

              {/* Page lines texture */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 28px, #8B7355 28px, #8B7355 29px)",
                }}
              />

              {/* Subtle Guilloche/Passport Background Seal */}
              <div className="absolute inset-0 opacity-[0.04] pointer-events-none flex items-center justify-center z-0">
                <div className="w-[80%] h-[80%] rounded-full border-[8px] border-double border-[#8B7355] flex items-center justify-center">
                  <div className="w-[85%] h-[85%] rounded-full border border-dashed border-[#8B7355]" />
                </div>
              </div>

              {/* Inside Content */}
              <div
                className="relative z-10 flex flex-col justify-between h-full p-5 md:p-8 text-[#3D4A3E]"
              >
                {/* Header */}
                <div className="text-center mt-1 z-10">
                  <p className="text-[7px] md:text-[9px] tracking-[0.25em] font-bold uppercase text-[#8B7355]">
                    Republic of the Philippines
                  </p>
                  <h3 className="text-[11px] md:text-[13px] font-extrabold tracking-[0.12em] uppercase text-[#3D4A3E] mt-0.5">
                    Barangay Carmona Pet Registry
                  </h3>
                  <div className="h-[1px] bg-gradient-to-r from-transparent via-[#8B7355]/30 to-transparent mt-1.5" />
                </div>

                {/* Identity Page Content (Photo + Details) */}
                <div className="flex gap-4 md:gap-6 items-center my-auto z-10">
                  {/* Left Column: Photo Area & Seal Stamp */}
                  <div className="relative flex flex-col items-center shrink-0">
                    {/* Photo Placeholder */}
                    <div className="w-20 h-24 md:w-26 md:h-30 bg-[#e8e0d0]/90 border border-[#d4c9b0] rounded flex flex-col items-center justify-center p-2 relative shadow-inner overflow-hidden">
                      {/* Photo border corners */}
                      <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-[#8B7355]/40" />
                      <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-[#8B7355]/40" />
                      <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-[#8B7355]/40" />
                      <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-[#8B7355]/40" />
                      
                      <PawPrint className="w-8 h-8 md:w-10 md:h-10 text-[#8B7355]/30 mb-2" />
                      <span className="text-[7px] md:text-[8px] uppercase tracking-wider font-semibold text-[#8B7355]/60 text-center leading-tight">
                        Affix Pet
                        <br />
                        Photo Here
                      </span>
                    </div>

                    {/* Colored Stamp overlapping photo */}
                    <div className="absolute -bottom-3 -right-3 w-16 h-16 md:w-[4.5rem] md:h-[4.5rem] rounded-full border border-dashed border-[#11913C]/40 p-0.5 bg-transparent rotate-[-12deg] flex items-center justify-center overflow-hidden mix-blend-multiply opacity-95">
                      <div className="absolute inset-0 rounded-full border border-[#11913C]/30 flex items-center justify-center p-0.5">
                        <img
                          src="/pawsport_logo.png"
                          alt="Official Seal"
                          className="w-full h-full object-contain filter saturate-[1.2]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Key Details */}
                  <div className="flex-1 space-y-1.5 text-[8px] md:text-[10px] leading-relaxed">
                    <div>
                      <span className="block text-[6px] md:text-[7px] text-[#8B7355] uppercase font-bold tracking-wider leading-none mb-0.5">
                        Pawsport No. / Numero
                      </span>
                      <span className="font-mono text-[9px] md:text-[11px] font-bold text-red-700 tracking-wider">
                        BC-2026-08942
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[6px] md:text-[7px] text-[#8B7355] uppercase font-bold tracking-wider leading-none mb-0.5">
                          Pet Name / Pangalan
                        </span>
                        <span className="font-bold border-b border-dashed border-[#8B7355]/40 block pb-0.5 text-[#3D4A3E]">
                          [ STAMPED / REG ]
                        </span>
                      </div>
                      <div>
                        <span className="block text-[6px] md:text-[7px] text-[#8B7355] uppercase font-bold tracking-wider leading-none mb-0.5">
                          Species / Uri
                        </span>
                        <span className="font-bold border-b border-dashed border-[#8B7355]/40 block pb-0.5 text-[#3D4A3E]">
                          DOG / CAT
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[6px] md:text-[7px] text-[#8B7355] uppercase font-bold tracking-wider leading-none mb-0.5">
                        Owner / Tagapangalaga
                      </span>
                      <span className="font-bold border-b border-dashed border-[#8B7355]/40 block pb-0.5 text-[#3D4A3E]">
                        Barangay Resident
                      </span>
                    </div>

                    <div>
                      <span className="block text-[6px] md:text-[7px] text-[#8B7355] uppercase font-bold tracking-wider leading-none mb-0.5">
                        Issued By / Barangay Admin
                      </span>
                      <span className="italic font-serif text-[#8B7355] border-b border-[#8B7355]/20 block pb-0.5 flex justify-between items-end">
                        <span>Carmona Health Office</span>
                        <span className="text-[5px] uppercase font-sans tracking-tight opacity-50">Authorized</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Stamps Zone (Visa Stamps) */}
                <div className="bg-[#ede5d3]/50 border border-[#d4c9b0]/50 rounded-xl p-2 md:p-3 my-1.5 z-10">
                  <div className="text-center mb-1">
                    <span className="text-[6px] md:text-[7px] text-[#8B7355]/70 uppercase tracking-widest font-extrabold">
                      VALIDATION STAMPS / MGA TATAK
                    </span>
                  </div>
                  <div className="flex justify-around items-center gap-2">
                    {[
                      { icon: PawPrint, label: "REGISTERED", color: "#11913C", rotate: "-6deg" },
                      { icon: Syringe, label: "VACCINATED", color: "#0092D4", rotate: "4deg" },
                      { icon: Shield, label: "PROTECTED", color: "#b91c1c", rotate: "-3deg" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex flex-col items-center gap-1 p-0.5 bg-transparent mix-blend-multiply rounded shrink-0"
                        style={{ transform: `rotate(${item.rotate})` }}
                      >
                        <div
                          className="w-10 h-10 md:w-11 md:h-11 rounded-full border-2 border-double flex flex-col items-center justify-center p-0.5"
                          style={{ borderColor: `${item.color}90`, color: item.color }}
                        >
                          <item.icon className="w-3 md:w-3.5 h-3 md:h-3.5 opacity-85" />
                          <span className="text-[4px] md:text-[5px] font-black tracking-tighter uppercase leading-none mt-0.5">
                            {item.label}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Machine Readable Zone (MRZ) */}
                <div className="text-center border-t border-[#8B7355]/10 pt-1.5 font-mono text-[7px] md:text-[8px] text-[#8B7355]/40 leading-none tracking-[0.2em] uppercase select-none z-10">
                  P&lt;PHLPAWSPORT&lt;&lt;CARMONA&lt;&lt;PET&lt;REGISTRY&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                  <br />
                  BC202606109M2606105&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;02
                </div>
              </div>
            </div>

            {/* ── Front Cover (opens on scroll) ── */}
            <motion.div
              style={{
                rotateY: coverRotate,
                transformOrigin: "left center",
                transformStyle: "preserve-3d",
                z: 1, // ensure the cover stays strictly in front of inside pages when closed
              }}
              className="absolute inset-0 rounded-r-2xl rounded-l-sm shadow-[6px_6px_30px_rgba(0,0,0,0.4)]"
            >
              {/* Cover Thickness Layer */}
              <div 
                className="absolute inset-0 rounded-r-2xl rounded-l-sm bg-[#052e14]"
                style={{
                  transform: "translateZ(-1px)",
                }}
              />

              {/* Front face of cover */}
              <div
                className="absolute inset-0 rounded-r-2xl rounded-l-sm overflow-hidden"
                style={{
                  background:
                    "linear-gradient(160deg, #0e6b2e 0%, #0a5224 30%, #084a1f 60%, #063d19 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
                  backfaceVisibility: "hidden",
                  transform: "translateZ(0px)",
                }}
              >
                {/* Leather texture overlay */}
                <div
                  className="absolute inset-0 opacity-20 rounded-r-2xl rounded-l-sm"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.05) 1px, transparent 1px), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.03) 1px, transparent 1px)",
                    backgroundSize: "4px 4px, 6px 6px",
                  }}
                />

                {/* Spine highlight on left */}
                <div className="absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r from-black/20 to-transparent rounded-l-sm" />

                {/* Gold embossed border */}
                <div className="absolute inset-4 md:inset-6 border border-[#c5a55a]/25 rounded-xl" />
                <div className="absolute inset-6 md:inset-8 border border-[#c5a55a]/15 rounded-lg" />

                {/* Corner decorations */}
                {["top-5 left-5 md:top-7 md:left-7", "top-5 right-5 md:top-7 md:right-7", "bottom-5 left-5 md:bottom-7 md:left-7", "bottom-5 right-5 md:bottom-7 md:right-7"].map(
                  (pos, i) => (
                    <div
                      key={i}
                      className={`absolute ${pos} w-4 h-4 md:w-5 md:h-5 border-[#c5a55a]/30`}
                      style={{
                        borderTopWidth: i < 2 ? "2px" : "0",
                        borderBottomWidth: i >= 2 ? "2px" : "0",
                        borderLeftWidth: i % 2 === 0 ? "2px" : "0",
                        borderRightWidth: i % 2 !== 0 ? "2px" : "0",
                      }}
                    />
                  )
                )}

                {/* Cover Content */}
                <div className="relative z-10 flex flex-col items-center justify-center h-full px-8">
                  {/* Embossed paw icon */}
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-[#c5a55a]/40 flex items-center justify-center mb-6 bg-[#084a1f] overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
                    <img
                      src="/pawsport_logo.png"
                      alt="PAWSPORT Embossed"
                      className="w-[120%] h-[120%] object-cover opacity-80"
                      style={{
                        filter: "sepia(1) hue-rotate(15deg) saturate(200%) brightness(0.8) contrast(1.5)",
                        mixBlendMode: "luminosity"
                      }}
                    />
                  </div>

                  {/* Title */}
                  <h2 className="text-3xl md:text-4xl font-bold text-[#c5a55a]/80 tracking-[0.25em] mb-2 font-serif">
                    PAWSPORT
                  </h2>
                  <div className="w-16 h-[1px] bg-[#c5a55a]/30 my-2" />
                  
                  {/* Cover text */}
                  <div className="flex flex-col items-center text-center max-w-[85%] mt-1">
                    <p className="text-[10px] md:text-[11px] text-[#c5a55a]/80 tracking-[0.18em] uppercase font-bold leading-relaxed">
                      Household Pet Care
                    </p>
                    <p className="text-[8px] md:text-[9px] text-[#c5a55a]/50 tracking-[0.12em] uppercase font-medium mt-0.5">
                      under Barangay Carmona
                    </p>
                  </div>

                  {/* Bottom emblem */}
                  <div className="absolute bottom-8 md:bottom-10 flex flex-col items-center gap-1">
                    <div className="w-4 h-4 border border-[#c5a55a]/20 rotate-45 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-[#c5a55a]/35 rounded-full" />
                    </div>
                    <p className="text-[7px] md:text-[8px] text-[#c5a55a]/25 tracking-[0.15em] uppercase mt-1">
                      Official Document
                    </p>
                  </div>
                </div>
              </div>

              {/* Back face of cover (inside of the cover when flipped) */}
              <div
                className="absolute inset-0 rounded-l-2xl rounded-r-sm overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #084a1f 0%, #063d19 100%)",
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(1px)",
                }}
              >
                {/* Simple inner cover pattern */}
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(197,165,90,0.1) 10px, rgba(197,165,90,0.1) 11px)",
                  }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
