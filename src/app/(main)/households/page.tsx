"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  MapPin,
  Phone,
  PawPrint,
  Eye,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import type { Household } from "@/types/database";
import { supabase } from "@/lib/supabase";

const purokOptions = [
  "All Puroks",
  "Purok 1 - Sampaguita",
  "Purok 2 - Rosal",
  "Purok 3 - Dahlia",
  "Purok 4 - Ilang-Ilang",
];

export default function HouseholdsPage() {
  const [households, setHouseholds] = useState<(Household & { petCount: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [purokFilter, setPurokFilter] = useState("All Puroks");
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    head_of_family: "",
    address_purok: "",
    contact_number: "",
  });

  const fetchHouseholds = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("households")
        .select(`
          *,
          pets (count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formatted = (data || []).map((h: any) => ({
        ...h,
        address_purok: h.address, // Mapping schema address to UI field
        petCount: h.pets?.[0]?.count || 0,
      }));

      setHouseholds(formatted);
    } catch (err) {
      console.error("Error fetching households:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouseholds();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      let profileId = null;
      if (userData?.user?.id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("profile_id")
          .eq("id", userData.user.id)
          .single();
        if (profile) profileId = profile.profile_id;
      }

      const id = "CAR-H" + Math.floor(1000 + Math.random() * 9000);

      const { error } = await supabase.from("households").insert({
        id,
        head_of_family: formData.head_of_family,
        address: formData.address_purok,
        contact_number: formData.contact_number,
        registered_by: profileId,
      });

      if (error) throw error;

      setDialogOpen(false);
      setFormData({ head_of_family: "", address_purok: "", contact_number: "" });
      fetchHouseholds();
    } catch (err) {
      console.error("Error creating household:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = households.filter((h) => {
    const matchesSearch =
      h.head_of_family.toLowerCase().includes(search.toLowerCase()) ||
      h.contact_number?.includes(search);
    const matchesPurok =
      purokFilter === "All Puroks" || h.address_purok === purokFilter;
    return matchesSearch && matchesPurok;
  });

  return (
    <>
      <Header
        title="Households"
        description="Manage household registrations in Barangay Carmona"
      />
      <div className="flex-1 p-6 space-y-6">
        {/* Controls Row */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                placeholder="Search by name or contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <Select value={purokFilter} onValueChange={(val) => setPurokFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-56 h-10 bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {purokOptions.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
            onClick={() => setDialogOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Add Household
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-white/90">
                  Register New Household
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleRegister}
                className="space-y-4 mt-2"
              >
                <div className="space-y-2">
                  <Label className="text-white/90">Head of Family</Label>
                  <Input
                    placeholder="Full name"
                    className="border-white/10 bg-white/5 text-white"
                    value={formData.head_of_family}
                    onChange={(e) => setFormData({ ...formData, head_of_family: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Purok / Zone</Label>
                  <Select
                    value={formData.address_purok}
                    onValueChange={(val) => setFormData({ ...formData, address_purok: val })}
                    required
                  >
                    <SelectTrigger className="border-white/10 bg-white/5 text-white">
                      <SelectValue placeholder="Select purok" />
                    </SelectTrigger>
                    <SelectContent>
                      {purokOptions.slice(1).map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Contact Number</Label>
                  <Input
                    placeholder="09XX-XXX-XXXX"
                    className="border-white/10 bg-white/5 text-white"
                    value={formData.contact_number}
                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-brand hover:bg-brand-light text-white"
                    disabled={submitting}
                  >
                    {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    Register
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Count */}
        <p className="text-sm text-white/50">
          Showing{" "}
          <span className="font-semibold text-white/90">
            {filtered.length}
          </span>{" "}
          household{filtered.length !== 1 ? "s" : ""}
        </p>

        {/* Table */}
        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Head of Family
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Purok / Zone
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Contact
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Pets
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Registered By
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10">
                    <Loader2 size={24} className="animate-spin text-brand mx-auto mb-2" />
                    <p className="text-white/50">Loading households...</p>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-white/50">
                    No households found. Register one above to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((h) => (
                  <TableRow
                    key={h.id}
                    className="border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <p className="text-sm font-medium text-white/90">
                        {h.head_of_family}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-white/80">
                        <MapPin size={13} className="text-white/40" />
                        {h.address_purok}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-white/80">
                        <Phone size={13} className="text-white/40" />
                        {h.contact_number || "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-brand/10 text-brand border-brand/20 font-medium"
                      >
                        <PawPrint size={12} className="mr-1" />
                        {h.petCount}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          h.registered_by?.startsWith("PWS-A")
                            ? "border-brand/30 text-brand bg-brand/5"
                            : "border-medical-blue/30 text-medical-blue bg-medical-blue/5"
                        }`}
                      >
                        {h.registered_by || "Unknown"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/households/${h.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-white/50 hover:text-brand"
                          >
                            <Eye size={15} />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-white/50 hover:text-medical-blue"
                        >
                          <Edit size={15} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-white/50 hover:text-destructive"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
