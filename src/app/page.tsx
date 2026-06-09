"use client";

import React from "react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { PawPrint, Shield, Syringe, Users, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import LoginSection from "./login-section";

export default function LandingPage() {
  return (
    <div className="flex flex-col bg-gradient-to-b from-[#0a1f10] via-[#0f2a16] to-[#0a1f10] overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a1f10]/70 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center p-1">
              <img
                src="/pawsport_logo.png"
                alt="Pawsport Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-white font-bold text-lg tracking-wide">
              PAWSPORT
            </span>
          </div>
          <a
            href="#login"
            className="px-5 py-2 rounded-full bg-brand hover:bg-brand-light text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-brand/30 hover:shadow-brand/50"
          >
            Sign In
          </a>
        </div>
      </nav>

      {/* ── Hero with Scroll Animation ── */}
      <div className="relative">
        {/* Background glow effects */}
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand/8 blur-[120px] pointer-events-none" />
        <div className="absolute top-64 left-1/4 w-[300px] h-[300px] rounded-full bg-medical-blue/5 blur-[100px] pointer-events-none" />

        <ContainerScroll
          titleComponent={
            <div className="pt-32 md:pt-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="flex items-center justify-center gap-2 mb-6"
              >
                <div className="px-4 py-1.5 rounded-full bg-brand/15 border border-brand/25 text-brand-light text-xs font-semibold tracking-widest uppercase">
                  Barangay Carmona
                </div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-4xl md:text-[5.5rem] font-bold text-white leading-[1.1] tracking-tight"
              >
                Your Pet&apos;s Health,
                <br />
                <span className="bg-gradient-to-r from-brand-light via-[#4ade80] to-medical-blue bg-clip-text text-transparent">
                  One Pawsport Away
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="text-base md:text-xl text-white/50 mt-6 max-w-2xl mx-auto leading-relaxed"
              >
                A centralized system for tracking household pet ownership and
                anti-rabies vaccination timelines — keeping our community safe,
                one paw at a time.
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1.2 }}
                className="mt-8 flex justify-center"
              >
                <ChevronDown className="w-6 h-6 text-white/30 animate-bounce" />
              </motion.div>
            </div>
          }
        >
          {/* Passport booklet inside the scroll card */}
          <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0d2818] via-[#112e1c] to-[#0a1f10] overflow-hidden">
            {/* Subtle texture overlay */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,rgba(17,145,60,0.3),transparent_70%)]" />

            {/* Passport content */}
            <div className="relative z-10 flex flex-col items-center justify-center gap-6 p-8">
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center p-3 shadow-2xl backdrop-blur-sm">
                <img
                  src="/pawsport_logo.png"
                  alt="PAWSPORT Logo"
                  className="w-full h-full object-contain drop-shadow-lg"
                />
              </div>

              <div className="text-center">
                <h2 className="text-2xl md:text-4xl font-bold text-white tracking-widest">
                  PAWSPORT
                </h2>
                <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-brand-light/60 to-transparent mx-auto my-3" />
                <p className="text-xs md:text-sm text-white/50 tracking-[0.25em] uppercase font-medium">
                  Carmona Household Pet Care
                </p>
              </div>

              {/* Decorative stamps */}
              <div className="flex gap-4 md:gap-8 mt-4">
                {[
                  {
                    icon: PawPrint,
                    label: "Registered",
                    color: "text-brand-light",
                  },
                  {
                    icon: Syringe,
                    label: "Vaccinated",
                    color: "text-medical-blue-light",
                  },
                  {
                    icon: Shield,
                    label: "Protected",
                    color: "text-[#4ade80]",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-dashed border-white/15 flex items-center justify-center">
                      <item.icon
                        className={`w-5 h-5 md:w-6 md:h-6 ${item.color}`}
                      />
                    </div>
                    <span className="text-[9px] md:text-[10px] text-white/40 uppercase tracking-wider font-medium">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ContainerScroll>
      </div>

      {/* ── Features Section ── */}
      <section className="relative py-24 md:py-32 -mt-40 md:-mt-64">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white">
              Everything You Need
            </h2>
            <p className="text-white/40 mt-4 max-w-lg mx-auto text-base md:text-lg">
              A complete suite of tools built for barangay health workers and pet
              owners.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Users,
                title: "Household Registry",
                desc: "Track families by Purok/Zone with complete contact info.",
                color: "from-brand/20 to-brand/5",
                iconColor: "text-brand-light",
                delay: 0,
              },
              {
                icon: PawPrint,
                title: "Pet Profiles",
                desc: "Maintain detailed records for every cat and dog in the barangay.",
                color: "from-[#4ade80]/20 to-[#4ade80]/5",
                iconColor: "text-[#4ade80]",
                delay: 0.1,
              },
              {
                icon: Syringe,
                title: "Vaccine Tracking",
                desc: "Automatic alerts for upcoming and overdue vaccinations.",
                color: "from-medical-blue/20 to-medical-blue/5",
                iconColor: "text-medical-blue-light",
                delay: 0.2,
              },
              {
                icon: Shield,
                title: "Secure Access",
                desc: "Role-based system for Admins, Encoders, and Members.",
                color: "from-amber-500/20 to-amber-500/5",
                iconColor: "text-amber-400",
                delay: 0.3,
              },
            ].map((feature) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: feature.delay }}
                className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-500"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}
                >
                  <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-white/40 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Login Section ── */}
      <section id="login" className="relative py-24 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1f10] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-brand/5 blur-[150px] pointer-events-none" />

        <div className="max-w-md mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                Welcome Back
              </h2>
              <p className="text-white/40 mt-3 text-sm">
                Sign in to access the Pawsport system
              </p>
            </div>

            <LoginSection />
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PawPrint className="w-4 h-4 text-brand-light/50" />
            <span className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} PAWSPORT — Barangay Carmona
            </span>
          </div>
          <p className="text-xs text-white/20">
            Carmona Household Pet Care System
          </p>
        </div>
      </footer>
    </div>
  );
}
