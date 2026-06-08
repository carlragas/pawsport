"use client";

import { useState } from "react";
import { PawPrint, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // TODO: Integrate Supabase Auth
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 800);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand via-brand-dark to-brand-900 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 -left-10 w-72 h-72 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-white/5 blur-xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-center items-center text-center px-12 w-full">
          <div className="w-32 h-32 rounded-3xl bg-white flex items-center justify-center mb-8 border border-white/20 shadow-2xl p-2">
            <img src="/pawsport_logo.png" alt="PAWSPORT Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
            PAWSPORT
          </h1>
          <p className="text-xl text-white/80 font-medium mb-2">
            Carmona Household Pet Care
          </p>
          <p className="text-sm text-white/60 max-w-sm leading-relaxed mt-4">
            A centralized system for tracking household pet ownership and
            anti-rabies vaccination timelines in Barangay Carmona.
          </p>

          {/* Stats preview */}
          <div className="flex gap-8 mt-12">
            {[
              { value: "500+", label: "Households" },
              { value: "1,200+", label: "Pets Tracked" },
              { value: "98%", label: "Vaccinated" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-white/50 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-white to-muted/50">
        <Card className="w-full max-w-md border-0 shadow-2xl shadow-brand/5">
          <CardContent className="p-8">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-1">
                <img src="/pawsport_logo.png" alt="PAWSPORT Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-dark-olive">PAWSPORT</h1>
                <p className="text-[11px] text-muted-foreground">
                  Carmona Pet Care
                </p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-dark-olive">
                Welcome back
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in to your staff account to continue
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-dark-olive font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@carmona.gov.ph"
                  className="h-11 bg-muted/30 border-muted-green/40 focus:border-brand focus:ring-brand/20"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-dark-olive font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-11 pr-10 bg-muted/30 border-muted-green/40 focus:border-brand focus:ring-brand/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-dark-olive transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-brand hover:bg-brand-light text-white font-semibold shadow-md shadow-brand/25 transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <p className="text-center text-xs text-muted-foreground mt-6">
              Only authorized Barangay Carmona health workers can access this
              system.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
