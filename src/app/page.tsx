"use client";

import React from "react";
import { PassportScroll } from "@/components/ui/passport-scroll";
import { PawPrint, Shield, Syringe, Users, ChevronDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import AuthSection from "./auth-section";

export default function LandingPage() {
  return (
    <div className="flex flex-col bg-gradient-to-b from-[#0a1f10] via-[#0f2a16] to-[#0a1f10] overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a1f10]/80 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/pawsport_logo.png"
                alt="Pawsport Logo"
                className="w-[115%] h-[115%] max-w-none object-cover"
              />
            </div>
            <span className="text-white font-bold text-xl tracking-wide">
              PAWSPORT
            </span>
          </div>
          <a
            href="#auth"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("auth")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-5 py-2 rounded-full bg-brand hover:bg-brand-light text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-brand/30 hover:shadow-brand/50"
          >
            Get Started
          </a>
        </div>
      </nav>

      {/* ── Hero with Passport Scroll Animation ── */}
      <div className="relative">
        {/* Background glow effects */}
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand/8 blur-[120px] pointer-events-none" />
        <div className="absolute top-64 left-1/4 w-[300px] h-[300px] rounded-full bg-medical-blue/5 blur-[100px] pointer-events-none" />

        <PassportScroll
          titleComponent={
            <div className="pt-24 md:pt-8">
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
                className="mt-6 flex flex-col items-center gap-2"
              >
                <span className="text-xs text-white/25 font-medium tracking-wider uppercase">Scroll to open</span>
                <ChevronDown className="w-5 h-5 text-white/30 animate-bounce" />
              </motion.div>
            </div>
          }
        />
      </div>

      {/* ── Features Section ── */}
      {/* We use -mt-[100vh] to perfectly close the blank space gap left by the scroll animation container */}
      <section className="relative py-24 md:py-32 -mt-[100vh] z-10">
        {/* Dark gradient top to smoothly transition out of the sticky area */}
        <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-transparent to-[#0a1f10] pointer-events-none" />
        <div className="max-w-6xl mx-auto px-6 relative pt-20">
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

      {/* ── How It Works Section ── */}
      <section className="relative py-24 bg-white/[0.02] border-y border-white/[0.05]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white">How It Works</h2>
            <p className="text-white/40 mt-3">The Barangay Carmona Registration Process</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Register Household",
                desc: "Sign up via the portal. A Barangay Admin will verify your residence and approve your account.",
              },
              {
                step: "02",
                title: "Add Pet Profiles",
                desc: "Once approved, log in and add your dogs and cats to your household registry.",
              },
              {
                step: "03",
                title: "Track Vaccinations",
                desc: "Health workers will log anti-rabies shots to your pets' digital passports.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2 }}
                className="relative"
              >
                <div className="text-6xl font-black text-white/[0.03] absolute -top-6 -left-4 select-none">
                  {item.step}
                </div>
                <div className="relative z-10 pt-4">
                  <CheckCircle2 className="w-6 h-6 text-brand-light mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Auth Section (Login & Register) ── */}
      <section id="auth" className="relative py-24 md:py-32">
        {/* Background ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1f10] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand/5 blur-[150px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="flex flex-col lg:flex-row min-h-[650px] rounded-3xl overflow-hidden shadow-2xl border border-white/[0.08]"
          >
            {/* Left Panel — Branding */}
            <div className="lg:w-1/2 bg-gradient-to-br from-brand via-[#0f2a16] to-[#0a1f10] relative overflow-hidden flex flex-col justify-center items-center text-center p-10 md:p-16">
              {/* Decorative elements */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-20 -left-10 w-72 h-72 rounded-full bg-white/5 blur-2xl" />
                <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-white/5 blur-xl" />
              </div>

              <div className="relative z-10 w-full max-w-sm">
                <div className="w-28 h-28 mx-auto rounded-3xl bg-white flex items-center justify-center mb-8 border border-white/20 shadow-xl p-2">
                  <img src="/pawsport_logo.png" alt="PAWSPORT Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                  PAWSPORT
                </h1>
                <p className="text-lg md:text-xl text-white/80 font-medium mb-2">
                  Carmona Household Pet Care
                </p>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  A centralized system for tracking household pet ownership and
                  anti-rabies vaccination timelines in Barangay Carmona.
                </p>

                {/* Stats preview */}
                <div className="flex gap-4 md:gap-8 justify-center mt-12">
                  {[
                    { value: "500+", label: "Households" },
                    { value: "1,200+", label: "Pets Tracked" },
                    { value: "98%", label: "Vaccinated" },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center">
                      <p className="text-xl md:text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-[10px] md:text-xs text-white/50 mt-1 uppercase tracking-wider">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Panel — Auth Form */}
            <div className="lg:w-1/2 bg-gradient-to-br from-[#f8fafc] to-[#e2e8f0] p-6 md:p-12 flex flex-col items-center justify-center relative">
              <div className="w-full max-w-md relative z-10">
                <AuthSection />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PawPrint className="w-4 h-4 text-brand-light/50" />
            <span className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} PAWSPORT — Carmona Household Pet Care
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
