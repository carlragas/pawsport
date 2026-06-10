"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Shield, CheckCircle2, Activity } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;

        if (userData?.user?.id) {
          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userData.user.id)
            .single();
          
          if (error) throw error;
          setProfile(data);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  return (
    <>
      <Header
        title="My Profile"
        description="View your personal information and system access level"
      />
      <div className="flex-1 p-6 flex justify-center items-start">
        {loading ? (
          <div className="py-20 flex flex-col items-center">
            <Loader2 size={32} className="animate-spin text-brand mb-4" />
            <p className="text-white/50">Loading profile data...</p>
          </div>
        ) : !profile ? (
          <div className="py-20 text-center">
            <p className="text-white/50">Profile not found. Please try logging in again.</p>
          </div>
        ) : (
          <Card className="w-full max-w-lg bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm shadow-xl">
            <CardHeader className="pb-4 border-b border-white/5 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mb-4">
                <User size={36} className="text-brand-light" />
              </div>
              <CardTitle className="text-2xl font-bold text-white/90">
                {profile.full_name}
              </CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  variant="outline"
                  className={`px-2 py-0.5 text-xs ${
                    profile.role === "Admin"
                      ? "border-brand/30 text-brand bg-brand/5"
                      : "border-medical-blue/30 text-medical-blue bg-medical-blue/5"
                  }`}
                >
                  <Shield size={12} className="mr-1" />
                  {profile.role}
                </Badge>
                <Badge
                  variant="outline"
                  className={`px-2 py-0.5 text-xs ${
                    profile.account_status === "Active"
                      ? "border-green-500/30 text-green-400 bg-green-500/5"
                      : profile.account_status === "Suspended"
                      ? "border-red-500/30 text-red-400 bg-red-500/5"
                      : "border-amber-500/30 text-amber-400 bg-amber-500/5"
                  }`}
                >
                  {profile.account_status === "Active" ? (
                    <CheckCircle2 size={12} className="mr-1" />
                  ) : (
                    <Activity size={12} className="mr-1" />
                  )}
                  {profile.account_status || "Pending"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                    System ID
                  </span>
                  <p className="text-sm text-white/80 font-mono bg-white/5 px-3 py-2 rounded-md border border-white/5">
                    {profile.profile_id}
                  </p>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                    Account Status
                  </span>
                  <p className="text-sm text-white/80">
                    Your account is currently <span className="font-semibold text-white/90">{profile.account_status || "Pending"}</span>. 
                    {profile.role === "Admin" ? " You have full administrative access." : " You have restricted access according to your role."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
