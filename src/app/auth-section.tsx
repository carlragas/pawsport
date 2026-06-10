"use client";

import { useState } from "react";
import { Eye, EyeOff, UserPlus, LogIn, CheckCircle2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";

export default function AuthSection() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");

  // Barangay Address States
  const [houseNo, setHouseNo] = useState("");
  const [streetName, setStreetName] = useState("");
  const [barangay, setBarangay] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");

  const supabase = createClient();

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ""); // keep only digits
    if (val.length > 11) val = val.substring(0, 11); // limit to 11 digits
    
    // format as XXXX-XXX-XXXX
    let formatted = "";
    if (val.length > 0) {
      formatted += val.substring(0, 4);
    }
    if (val.length > 4) {
      formatted += "-" + val.substring(4, 7);
    }
    if (val.length > 7) {
      formatted += "-" + val.substring(7, 11);
    }
    setContact(formatted);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Redirect to dashboard on success
    window.location.href = "/dashboard";
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (!allPasswordRequirementsMet) {
      setError("Please meet all password requirements.");
      setLoading(false);
      return;
    }

    // Send raw address fields — the Supabase trigger will format them
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          contact_number: contact,
          house_no: houseNo,
          street_name: streetName,
          barangay: barangay,
          city: city,
          zip_code: zipCode,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setSuccess(
      "Registration submitted! Please check your email to confirm your account, then wait for a Barangay Admin to approve."
    );
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setFullName("");
    setContact("");
    setHouseNo("");
    setStreetName("");
    setBarangay("");
    setCity("");
    setZipCode("");
  };

  // Password requirement checks
  const allPasswordRequirementsMet =
    password.length >= 6 &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password);

  return (
    <div className="w-full max-w-md mx-auto">
      {/* ── Tabs ── */}
      <div className="flex p-1 mb-6 bg-white/[0.03] backdrop-blur-md rounded-2xl border border-white/[0.08]">
        <button
          onClick={() => {
            setActiveTab("login");
            setError(null);
            setSuccess(null);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
            activeTab === "login"
              ? "bg-brand text-white shadow-lg shadow-brand/20"
              : "text-white/40 hover:text-white/80"
          }`}
        >
          <LogIn size={16} />
          Sign In
        </button>
        <button
          onClick={() => {
            setActiveTab("register");
            setError(null);
            setSuccess(null);
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
            activeTab === "register"
              ? "bg-[#0092D4] text-white shadow-lg shadow-[#0092D4]/20"
              : "text-white/40 hover:text-white/80"
          }`}
        >
          <UserPlus size={16} />
          Register
        </button>
      </div>

      {/* ── Form Container ── */}
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-8 shadow-2xl shadow-black/40 overflow-hidden relative min-h-[400px]">
        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Success Message */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-brand/10 border border-brand/20 text-brand-light text-xs text-center"
          >
            {success}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === "login" ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-center mb-8">
                <h3 className="text-xl font-bold text-white">Welcome Back</h3>
                <p className="text-xs text-white/40 mt-1">
                  Access your Pawsport account
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70 ml-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@carmona.gov.ph"
                    required
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition-all duration-300 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70 ml-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full h-11 px-4 pr-11 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition-all duration-300 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-brand hover:bg-brand-light text-white font-semibold text-sm shadow-lg shadow-brand/25 hover:shadow-brand/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-white">Resident Sign Up</h3>
                <p className="text-xs text-white/40 mt-1">
                  Create an account to track your pets
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70 ml-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Juan Dela Cruz"
                    required
                    className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-white/70 ml-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="juan@example.com"
                      required
                      className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-white/70 ml-1">
                      Contact Number
                    </label>
                    <input
                      type="tel"
                      value={contact}
                      onChange={handleContactChange}
                      placeholder="XXXX-XXX-XXXX"
                      required
                      className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-sm"
                    />
                  </div>
                </div>

                {/* Barangay Address Section */}
                <div className="space-y-2 border-t border-white/5 pt-3">
                  <label className="text-xs font-semibold text-[#0092D4] tracking-wide ml-1 uppercase">
                    Barangay Address
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] text-white/55 ml-1">House No</span>
                      <input
                        type="text"
                        value={houseNo}
                        onChange={(e) => setHouseNo(e.target.value)}
                        placeholder="123"
                        required
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-xs"
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <span className="text-[10px] text-white/55 ml-1">Street Name</span>
                      <input
                        type="text"
                        value={streetName}
                        onChange={(e) => setStreetName(e.target.value)}
                        placeholder="Purok 1 / Rizal St."
                        required
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] text-white/55 ml-1">Barangay</span>
                      <input
                        type="text"
                        value={barangay}
                        onChange={(e) => setBarangay(e.target.value)}
                        placeholder="Carmona"
                        required
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-white/55 ml-1">City</span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Makati"
                        required
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-white/55 ml-1">ZIP Code</span>
                      <input
                        type="text"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        placeholder="1207"
                        required
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-white/5 pt-3">
                  <label className="text-xs font-medium text-white/70 ml-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-sm"
                  />

                  {/* Password Requirements Checklist */}
                  {password.length > 0 && (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2 px-1">
                      {[
                        { label: "Minimum of 6 characters", met: password.length >= 6 },
                        { label: "One uppercase letter (A–Z)", met: /[A-Z]/.test(password) },
                        { label: "One numeric digit (0–9)", met: /\d/.test(password) },
                        { label: "One special character (!@#$%)", met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password) },
                      ].map((req) => (
                        <div key={req.label} className="flex items-center gap-1.5">
                          {req.met ? (
                            <CheckCircle2 className="w-3 h-3 text-brand-light shrink-0" />
                          ) : (
                            <Circle className="w-3 h-3 text-white/20 shrink-0" />
                          )}
                          <span className={`text-[10px] transition-colors duration-200 ${req.met ? "text-brand-light" : "text-white/30"}`}>
                            {req.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70 ml-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-[#0092D4]/60 focus:ring-1 focus:ring-[#0092D4]/30 transition-all duration-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !allPasswordRequirementsMet}
                  className="w-full h-11 rounded-xl bg-[#0092D4] hover:bg-[#33a8dd] text-white font-semibold text-sm shadow-lg shadow-[#0092D4]/25 hover:shadow-[#0092D4]/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing up...
                    </span>
                  ) : (
                    "Sign Up"
                  )}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === "login" && (
          <p className="text-center text-[10px] text-white/20 mt-6 leading-relaxed">
            Only authorized Barangay Carmona health workers and
            <br />
            registered members can access this system.
          </p>
        )}
      </div>
    </div>
  );
}
