"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2,
  User,
  Shield,
  CheckCircle2,
  Activity,
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  Save,
  X,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Edit mode
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: "",
    contact_number: "",
    address: "",
  });

  // Delete confirmation
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const supabase = createClient();

  const fetchProfile = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setLoading(false);
        return;
      }

      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError) throw userError;

      if (userData?.user?.id) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userData.user.id)
          .single();

        if (profileError) throw profileError;

        const { data: householdData } = await supabase
          .from("households")
          .select("address, contact_number, email_address")
          .eq("email_address", userData.user.email)
          .maybeSingle();

        const merged = { ...profileData, ...(householdData || {}), email: userData.user.email };
        setProfile(merged);
        setEditForm({
          full_name: merged.full_name || "",
          contact_number: merged.contact_number || "",
          address: merged.address || "",
        });
      }
    } catch (err: any) {
      console.error("Error fetching profile:", err);
      setErrorMsg(err.message || "An unknown error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      // Update profiles table (full_name)
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: editForm.full_name })
        .eq("id", profile.id);

      if (profileError) throw profileError;

      // Update households table (contact_number, address, head_of_family)
      const { error: hhError } = await supabase
        .from("households")
        .update({
          head_of_family: editForm.full_name,
          contact_number: editForm.contact_number,
          address: editForm.address,
        })
        .eq("email_address", profile.email);

      if (hhError) throw hhError;

      // Update local state
      setProfile((prev: any) => ({
        ...prev,
        full_name: editForm.full_name,
        contact_number: editForm.contact_number,
        address: editForm.address,
      }));
      setEditing(false);
      toast.success("Profile saved successfully");
    } catch (err: any) {
      console.error("Error saving profile:", err);
      setErrorMsg(err.message || "Failed to save changes.");
      toast.error("Failed to save profile: " + (err.message || "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!profile) return;
    setDeleting(true);
    try {
      // Delete profile (cascade will handle household)
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", profile.id);

      if (error) throw error;

      // Sign out the user after deletion
      await supabase.auth.signOut();
      toast.success("Account deleted successfully");
      router.push("/");
    } catch (err: any) {
      console.error("Error deleting account:", err);
      setErrorMsg(err.message || "Failed to delete account.");
      toast.error("Failed to delete account: " + (err.message || "Unknown error"));
      setDeleting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditForm({
      full_name: profile?.full_name || "",
      contact_number: profile?.contact_number || "",
      address: profile?.address || "",
    });
  };

  return (
    <>
      <Header
        title="My Profile"
        description="View and manage your personal information"
      />
      <div className="flex-1 p-6 flex justify-center items-start">
        {loading ? (
          <div className="py-20 flex flex-col items-center">
            <Loader2 size={32} className="animate-spin text-brand mb-4" />
            <p className="text-white/50">Loading profile data...</p>
          </div>
        ) : errorMsg ? (
          <div className="py-20 text-center max-w-md">
            <p className="text-red-400 font-mono text-sm bg-red-500/10 p-3 rounded-md border border-red-500/20 mb-4 text-left">
              {errorMsg}
            </p>
            <p className="text-white/50">
              There was a problem fetching your profile from the database.
            </p>
          </div>
        ) : !profile ? (
          <div className="py-20 text-center">
            <p className="text-white/50">
              Profile not found. Please try logging in again.
            </p>
          </div>
        ) : (
          <Card className="w-full max-w-lg bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm shadow-xl">
            <CardHeader className="pb-4 border-b border-white/5 flex flex-col items-center text-center relative">
              {/* Edit / Cancel button */}
              <div className="absolute top-4 right-4">
                {editing ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelEdit}
                    className="text-white/50 hover:text-white hover:bg-white/10 h-8 w-8 p-0"
                  >
                    <X size={16} />
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(true)}
                    className="text-white/50 hover:text-white hover:bg-white/10 h-8 w-8 p-0"
                  >
                    <Pencil size={16} />
                  </Button>
                )}
              </div>

              <div className="w-20 h-20 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mb-4">
                <User size={36} className="text-brand-light" />
              </div>

              {editing ? (
                <div className="w-full max-w-xs">
                  <Label className="text-xs text-white/40 uppercase tracking-wider font-semibold">
                    Full Name
                  </Label>
                  <Input
                    value={editForm.full_name}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        full_name: e.target.value,
                      }))
                    }
                    className="mt-1 bg-white/5 border-white/10 text-white text-center text-lg font-bold"
                  />
                </div>
              ) : (
                <CardTitle className="text-2xl font-bold text-white/90">
                  {profile.full_name}
                </CardTitle>
              )}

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                      System ID
                    </span>
                    <p className="text-sm text-white/80 font-mono bg-white/5 px-3 py-2 rounded-md border border-white/5 w-full">
                      {profile.profile_id}
                    </p>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                      Contact Number
                    </span>
                    {editing ? (
                      <Input
                        value={editForm.contact_number}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, "");
                          if (val.length > 11) val = val.substring(0, 11);
                          let formatted = "";
                          if (val.length > 0) formatted += val.substring(0, 4);
                          if (val.length > 4) formatted += "-" + val.substring(4, 7);
                          if (val.length > 7) formatted += "-" + val.substring(7, 11);
                          setEditForm((prev) => ({
                            ...prev,
                            contact_number: formatted,
                          }));
                        }}
                        placeholder="09XX-XXX-XXXX"
                        className="bg-white/5 border-white/10 text-white text-sm w-full"
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-white/80 bg-white/5 px-3 py-2 rounded-md border border-white/5 w-full">
                        <Phone size={14} className="text-white/40" />
                        {profile.contact_number || "Not provided"}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col md:col-span-2">
                    <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                      Email Address
                    </span>
                    <div className="flex items-center gap-2 text-sm text-white/80 bg-white/5 px-3 py-2 rounded-md border border-white/5 w-full">
                      <Mail size={14} className="text-white/40" />
                      {profile.email_address || profile.email || "Not provided"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col pt-2">
                  <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1">
                    Home Address
                  </span>
                  {editing ? (
                    <Input
                      value={editForm.address}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                      placeholder="123 Street, Barangay, City"
                      className="bg-white/5 border-white/10 text-white text-sm"
                    />
                  ) : (
                    <div className="flex items-start gap-2 text-sm text-white/80 bg-white/5 px-3 py-3 rounded-md border border-white/5">
                      <MapPin
                        size={16}
                        className="text-white/40 mt-0.5 shrink-0"
                      />
                      <span className="leading-relaxed">
                        {profile.address || "Not provided"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col pt-2 border-t border-white/5">
                  <span className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-1 mt-2">
                    Account Status
                  </span>
                  <p className="text-sm text-white/80">
                    Your account is currently{" "}
                    <span className="font-semibold text-white/90">
                      {profile.account_status || "Pending"}
                    </span>
                    .{" "}
                    {profile.role === "Admin"
                      ? " You have full administrative access."
                      : " You have restricted access according to your role."}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                {editing ? (
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-brand hover:bg-brand-light text-white"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin mr-2" />
                    ) : (
                      <Save size={14} className="mr-2" />
                    )}
                    Save Changes
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setEditing(true)}
                      className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10"
                    >
                      <Pencil size={14} className="mr-2" />
                      Edit Profile
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteOpen(true)}
                      className="w-full bg-red-500/5 border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 size={14} className="mr-2" />
                      Delete Account
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Delete Account Confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="bg-[#0f2a16] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Your Account</DialogTitle>
            <DialogDescription className="text-white/50">
              This will permanently remove your profile, household data, and all
              associated pet records from the system. You will be signed out
              immediately. This action{" "}
              <span className="font-semibold text-red-400">cannot be undone</span>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="bg-white/5 border-white/10 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 hover:text-red-300"
            >
              {deleting ? (
                <Loader2 size={14} className="animate-spin mr-2" />
              ) : (
                <Trash2 size={14} className="mr-2" />
              )}
              Delete My Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
