"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  PawPrint,
  Syringe,
  LogOut,
  Menu,
  X,
  Shield,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Households", href: "/households", icon: Home },
  { label: "Pets", href: "/pets", icon: PawPrint },
  { label: "Vaccinations", href: "/vaccinations", icon: Syringe },
  { label: "Profile", href: "/profile", icon: User },
];

interface SidebarProps {
  userRole?: "Admin" | "Facilitator";
  userName?: string;
  staffId?: string;
}

export function Sidebar({ userRole = "Admin", userName = "Staff User", staffId = "CPE-A001" }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-brand text-white p-2 rounded-lg shadow-lg"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-full w-64
          bg-[#0a1f10]/80 backdrop-blur-xl border-r border-white/5
          flex flex-col
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo / Branding */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
              <img src="/pawsport_logo.png" alt="PAWSPORT Logo" className="w-[115%] h-[115%] max-w-none object-cover" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-wide">
                PAWSPORT
              </h1>
              <p className="text-[11px] text-white/50 leading-tight">
                Carmona Pet Care
              </p>
            </div>
          </div>
        </div>
 
        <Separator className="mx-4" />
 
        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-brand text-white shadow-sm shadow-brand/20 font-semibold"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }
                `}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
          
          {userRole === "Admin" && (
            <Link
              href="/users"
              onClick={() => setMobileOpen(false)}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-200
                ${
                  pathname === "/users" || pathname.startsWith("/users/")
                    ? "bg-brand text-white shadow-sm shadow-brand/20 font-semibold"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }
              `}
            >
              <Users size={18} />
              Users
            </Link>
          )}
        </nav>
 
        <Separator className="mx-4" />
 
        {/* User Info */}
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <Shield size={16} className="text-brand-light" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {userName}
              </p>
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 h-4 ${
                    userRole === "Admin"
                      ? "border-brand/30 text-brand bg-brand/5"
                      : "border-medical-blue/30 text-medical-blue bg-medical-blue/5"
                  }`}
                >
                  {userRole}
                  </Badge>
                <span className="text-[10px] text-white/40">
                  {staffId}
                </span>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full bg-white/5 border-white/10 text-white hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
          >
            <LogOut size={14} className="mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>
    </>
  );
}
