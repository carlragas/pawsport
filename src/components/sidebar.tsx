"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Info,
  Calendar,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/utils/supabase/client";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Households", href: "/households", icon: Home },
  { label: "Pets", href: "/pets", icon: PawPrint },
  { label: "Vaccinations", href: "/vaccinations", icon: Syringe },
  { label: "Appointments", href: "/appointments", icon: Calendar },
  { label: "Profile", href: "/profile", icon: User },
  { label: "About Us", href: "/about", icon: Info },
];

interface SidebarProps {
  userRole?: "Admin" | "Facilitator";
  userName?: string;
  staffId?: string;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const [profile, setProfile] = useState<{
    full_name: string;
    role: string;
    profile_id: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/");
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user?.id) {
        const { data } = await supabase
          .from("profiles")
          .select("full_name, role, profile_id")
          .eq("id", userData.user.id)
          .maybeSingle();
        
        if (data) {
          setProfile(data);
        }
      }
      setLoading(false);
    }
    
    loadUser();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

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
                Carmona Household Pet Care
              </p>
            </div>
          </div>
        </div>
 
        <div className="px-4">
          <Separator />
        </div> 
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
          
          {profile?.role === "Admin" && (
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
 
        <div className="px-4">
          <Separator />
        </div> 
        {/* User Info */}
        <div className="p-4 space-y-3">
          {loading ? (
            <div className="h-10 bg-white/5 animate-pulse rounded-lg" />
          ) : profile ? (
            <Link href="/profile" className="flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/10 transition-colors">
                <Shield size={16} className="text-brand-light group-hover:text-brand transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate group-hover:text-brand-light transition-colors">
                  {profile.full_name}
                </p>
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={`text-[10px] px-1.5 py-0 h-4 ${
                      profile.role === "Admin"
                        ? "border-brand/30 text-brand bg-brand/5"
                        : "border-medical-blue/30 text-medical-blue bg-medical-blue/5"
                    }`}
                  >
                    {profile.role}
                  </Badge>
                  <span className="text-[10px] text-white/40 truncate">
                    {profile.profile_id}
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="text-xs text-white/50 text-center py-2">Profile Error</div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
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
