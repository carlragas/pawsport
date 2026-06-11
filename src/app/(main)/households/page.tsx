"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { PaginationControls } from "@/components/pagination-controls";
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
  Mail,
  PawPrint,
  Eye,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import type { Household } from "@/types/database";
import { createClient } from "@/utils/supabase/client";

export default function HouseholdsPage() {
  const [households, setHouseholds] = useState<(Household & { petCount: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortBy, setSortBy] = useState("created_at_desc");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    head_of_family: "",
    address: "",
    contact_number: "",
    email_address: "",
  });

  const supabase = createClient();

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
    const fetchRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if (data) setUserRole(data.role);
      }
    };
    fetchRole();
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
        address: formData.address,
        contact_number: formData.contact_number,
        email_address: formData.email_address || null,
        registered_by: profileId,
      });

      if (error) throw error;

      setDialogOpen(false);
      setFormData({ head_of_family: "", address: "", contact_number: "", email_address: "" });
      fetchHouseholds();
      toast.success("Household registered successfully");
    } catch (err: any) {
      console.error("Error creating household:", err);
      toast.error("Failed to register household: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase.from("households").delete().eq("id", deleteTarget);
      if (error) throw error;
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      fetchHouseholds();
      toast.success("Household deleted successfully");
    } catch (err: any) {
      console.error("Error deleting household:", err);
      toast.error("Failed to delete household: " + (err.message || "Unknown error"));
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = households.filter((h) => {
    return (
      h.head_of_family.toLowerCase().includes(search.toLowerCase()) ||
      h.contact_number?.includes(search) ||
      h.address?.toLowerCase().includes(search.toLowerCase()) ||
      h.email_address?.toLowerCase().includes(search.toLowerCase())
    );
  }).sort((a, b) => {
    switch (sortBy) {
      case "name_asc": return a.head_of_family.localeCompare(b.head_of_family);
      case "name_desc": return b.head_of_family.localeCompare(a.head_of_family);
      case "created_at_asc": return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      case "created_at_desc": default: return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    }
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sortBy]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedHouseholds = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
                placeholder="Search by name, address, contact, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30 w-full"
              />
            </div>
            
            <Select value={sortBy} onValueChange={(val) => setSortBy(val || "created_at_desc")}>
              <SelectTrigger className="w-full sm:w-48 h-10 bg-white/5 border-white/10 text-white">
                <div className="flex-1 text-left truncate">
                  {sortBy === "created_at_desc" && "Sort by: Newest First"}
                  {sortBy === "created_at_asc" && "Sort by: Oldest First"}
                  {sortBy === "name_asc" && "Sort by: Name A-Z"}
                  {sortBy === "name_desc" && "Sort by: Name Z-A"}
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at_desc">Sort by: Newest First</SelectItem>
                <SelectItem value="created_at_asc">Sort by: Oldest First</SelectItem>
                <SelectItem value="name_asc">Sort by: Name A-Z</SelectItem>
                <SelectItem value="name_desc">Sort by: Name Z-A</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {userRole !== "Member" && (
            <Button 
              className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
              onClick={() => setDialogOpen(true)}
            >
              <Plus size={16} className="mr-2" />
              Add Household
            </Button>
          )}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white">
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
                    className="border-white/10 bg-white/5 text-white w-full h-10"
                    value={formData.head_of_family}
                    onChange={(e) => setFormData({ ...formData, head_of_family: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Address</Label>
                  <Input
                    placeholder="Full home address"
                    className="border-white/10 bg-white/5 text-white w-full h-10"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Contact Number</Label>
                  <Input
                    placeholder="09XX-XXX-XXXX"
                    className="border-white/10 bg-white/5 text-white w-full h-10"
                    value={formData.contact_number}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, "");
                      if (val.length > 11) val = val.substring(0, 11);
                      let formatted = "";
                      if (val.length > 0) formatted += val.substring(0, 4);
                      if (val.length > 4) formatted += "-" + val.substring(4, 7);
                      if (val.length > 7) formatted += "-" + val.substring(7, 11);
                      setFormData({ ...formData, contact_number: formatted });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Email Address</Label>
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    className="border-white/10 bg-white/5 text-white w-full h-10"
                    value={formData.email_address}
                    onChange={(e) => setFormData({ ...formData, email_address: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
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

          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white/90">
                  Delete Household
                </DialogTitle>
              </DialogHeader>
              <div className="py-4 text-white/70">
                Are you sure you want to delete this household? This action cannot be undone.
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeleteDialogOpen(false)}
                  className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDelete}
                  className="bg-destructive hover:bg-destructive/90 text-white"
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                  Delete
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Count */}
        <p className="text-sm text-white/50">
          Showing <span className="font-semibold text-white/90">
            {filtered.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </span> - <span className="font-semibold text-white/90">
            {Math.min(currentPage * itemsPerPage, filtered.length)}
          </span> of <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          household{filtered.length !== 1 ? "s" : ""}
        </p>

        {/* Table */}
        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
                  Head of Family
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Address
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Contact
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Email
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Pets
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Registered By
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10">
                    <Loader2 size={24} className="animate-spin text-brand mx-auto mb-2" />
                    <p className="text-white/50">Loading households...</p>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-white/50">
                    No households found. Register one above to get started.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedHouseholds.map((h) => (
                  <TableRow
                    key={h.id}
                    className="border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <TableCell className="pl-6">
                      <p className="text-sm font-medium text-white/90">
                        {h.head_of_family}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-white/80">
                        <MapPin size={13} className="text-white/40 shrink-0" />
                        <span className="truncate max-w-[200px]" title={h.address}>
                          {h.address}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-white/80">
                        <Phone size={13} className="text-white/40 shrink-0" />
                        {h.contact_number || "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-white/80">
                        <Mail size={13} className="text-white/40 shrink-0" />
                        <span className="truncate max-w-[180px]" title={h.email_address || undefined}>
                          {h.email_address || "—"}
                        </span>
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
                    <TableCell className="text-right pr-6">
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
                        {userRole !== "Member" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeleteTarget(h.id);
                              setDeleteDialogOpen(true);
                            }}
                            className="h-8 w-8 text-white/50 hover:text-destructive"
                          >
                            <Trash2 size={15} />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Pagination Controls */}
        {filtered.length > 0 && (
          <div className="mt-8 border-t border-white/10 pt-6 flex justify-center">
            <div className="max-w-2xl w-full">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(items) => {
                  setItemsPerPage(items);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
