"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageCropper } from "@/components/image-cropper";
import { PaginationControls } from "@/components/pagination-controls";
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
import { Search, Dog, Cat, Syringe, MapPin, Plus, Loader2, Edit, LayoutGrid, List, Upload, Camera, Trash2, User, Phone, Mail, Crop, ClipboardCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { getVaccinationStatus, getStatusColor } from "@/lib/vaccination-utils";
import type { VaccinationStatus } from "@/types/database";

function StatusBadge({ status }: { status: VaccinationStatus }) {
  const colors = getStatusColor(status);
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} font-medium text-[10px] leading-tight px-1.5 py-0 rounded`}
    >
      {status}
    </Badge>
  );
}

function DraggableVaccineList({ vaccines }: { vaccines: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div 
      ref={scrollRef}
      className={`flex gap-2 overflow-x-auto pb-1 ${isDragging ? "cursor-grabbing snap-none" : "cursor-grab snap-x scroll-smooth"}`}
      style={{ scrollbarWidth: 'none' }}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
    >
      {vaccines.map((vax: any) => {
        const vaxStatus = vax.status === "Scheduled" || vax.status === "Pending Approval" ? vax.status : getVaccinationStatus(vax.expiration_date);
        return (
          <div key={vax.id} className="flex-shrink-0 bg-white/[0.04] border border-white/10 rounded px-2 py-1.5 snap-start min-w-[140px] flex flex-col gap-1 select-none">
            <div className="flex justify-between items-center gap-2 pointer-events-none">
              <span className="block text-white/80 truncate font-medium text-[10px] flex-1">{vax.vaccine_type}</span>
              <StatusBadge status={vaxStatus} />
            </div>
            {vax.status === "Scheduled" && vax.scheduled_date ? (
              <span className="block text-white/40 text-[9px] pointer-events-none">Scheduled: {new Date(vax.scheduled_date).toLocaleDateString()}</span>
            ) : vax.status === "Pending Approval" ? (
              <span className="block text-white/40 text-[9px] pointer-events-none">Pending Approval</span>
            ) : vax.expiration_date ? (
              <span className="block text-white/40 text-[9px] pointer-events-none">Exp: {new Date(vax.expiration_date).toLocaleDateString()}</span>
            ) : (
              <span className="block text-white/40 text-[9px] pointer-events-none">No Record</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function PetsPage() {
  const [pets, setPets] = useState<any[]>([]);
  const [households, setHouseholds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  
  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("All Species");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [prevStatusFilter, setPrevStatusFilter] = useState("All Status");
  const [viewMode, setViewMode] = useState<"table" | "card">("card");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortBy, setSortBy] = useState("created_at_desc");

  useEffect(() => {
    setCurrentPage(1);
  }, [search, speciesFilter, statusFilter, sortBy]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewPet, setViewPet] = useState<any>(null);

  // Image upload states
  const [registerImageFile, setRegisterImageFile] = useState<File | null>(null);
  const [registerImagePreview, setRegisterImagePreview] = useState("");
  
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState("");

  // Cropper states
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [cropType, setCropType] = useState<"register" | "edit" | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    species: "",
    breed: "",
    gender: "",
    household_id: "",
  });
  const [editFormData, setEditFormData] = useState({
    id: "",
    name: "",
    species: "",
    breed: "",
    gender: "",
    household_id: "",
    status: "Active",
    image_url: "",
  });

  const supabase = createClient();

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch pets
      const { data: petsData, error: petsError } = await supabase
        .from("pets")
        .select(`
          *,
          households ( id, head_of_family, address, contact_number, email_address ),
          vaccination_records ( id, vaccine_type, expiration_date, status, scheduled_date )
        `)
        .order("created_at", { ascending: false });

      if (petsError) throw petsError;
      
      const formattedPets = (petsData || []).map((p: any) => {
        const sortedVax = p.vaccination_records?.sort((a: any, b: any) => {
          const timeA = a.status === "Scheduled" ? new Date(a.scheduled_date || 0).getTime() : new Date(a.expiration_date || 0).getTime();
          const timeB = b.status === "Scheduled" ? new Date(b.scheduled_date || 0).getTime() : new Date(b.expiration_date || 0).getTime();
          return timeB - timeA; // Descending to get latest action at index 0
        }) || [];
        const latestVax = sortedVax[0];
        const status = latestVax ? (latestVax.status === "Scheduled" || latestVax.status === "Pending Approval" ? latestVax.status : getVaccinationStatus(latestVax.expiration_date)) : "No Record";
        return {
          ...p,
          householdName: p.households?.head_of_family || "Unknown",
          purok: p.households?.address || "Unknown",
          contactNumber: p.households?.contact_number || "—",
          emailAddress: p.households?.email_address || "—",
          latestVaccine: latestVax ? latestVax.vaccine_type : "No Record",
          vaccineExpiry: latestVax ? latestVax.expiration_date : null,
          vaccineScheduled: latestVax ? latestVax.scheduled_date : null,
          vaccineStatus: status,
          allVaccines: sortedVax,
        };
      });
      setPets(formattedPets);

      // Fetch households for dropdown
      const { data: hhData } = await supabase.from("households").select("id, head_of_family").order("head_of_family");
      setHouseholds(hhData || []);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const fetchRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if (data) setUserRole(data.role);
      }
    };
    fetchRole();
  }, []);

  const uploadImage = async (file: File, petId: string): Promise<string> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${petId}-${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from("pet-photos")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("pet-photos")
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const id = "CAR-P" + Math.floor(1000 + Math.random() * 9000);
      let imageUrl = null;

      if (registerImageFile) {
        imageUrl = await uploadImage(registerImageFile, id);
      }

      const { error } = await supabase.from("pets").insert({
        id,
        name: formData.name,
        species: formData.species,
        breed: formData.breed,
        gender: formData.gender,
        household_id: formData.household_id,
        status: "Active",
        image_url: imageUrl,
      });

      if (error) throw error;

      setDialogOpen(false);
      setFormData({ name: "", species: "", breed: "", gender: "", household_id: "" });
      setRegisterImageFile(null);
      setRegisterImagePreview("");
      fetchData();
      toast.success("Pet registered successfully");
    } catch (err: any) {
      console.error("Error creating pet:", err);
      toast.error("Failed to register pet: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditOpen = (pet: any) => {
    setEditFormData({
      id: pet.id,
      name: pet.name,
      species: pet.species,
      breed: pet.breed || "",
      gender: pet.gender,
      household_id: pet.household_id || "",
      status: pet.status || "Active",
      image_url: pet.image_url || "",
    });
    setEditImageFile(null);
    setEditImagePreview(pet.image_url || "");
    setEditDialogOpen(true);
  };

  const handleUpdatePet = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let imageUrl = editFormData.image_url;

      if (editImageFile) {
        imageUrl = await uploadImage(editImageFile, editFormData.id);
      } else if (editImagePreview === "") {
        imageUrl = "";
      }

      const { error } = await supabase
        .from("pets")
        .update({
          name: editFormData.name,
          species: editFormData.species,
          breed: editFormData.breed,
          gender: editFormData.gender,
          household_id: editFormData.household_id,
          status: editFormData.status,
          image_url: imageUrl || null,
        })
        .eq("id", editFormData.id);

      if (error) throw error;

      setEditDialogOpen(false);
      setEditImageFile(null);
      setEditImagePreview("");
      fetchData();
      toast.success("Pet updated successfully");
    } catch (err: any) {
      console.error("Error updating pet:", err);
      toast.error("Failed to update pet: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase.from("pets").delete().eq("id", deleteTarget);
      if (error) throw error;
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      fetchData();
      toast.success("Pet deleted successfully");
    } catch (err: any) {
      console.error("Error deleting pet:", err);
      toast.error("Failed to delete pet: " + (err.message || "Unknown error"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleApprovePet = async (petId: string) => {
    try {
      const { error } = await supabase.from("pets").update({ status: "Active" }).eq("id", petId);
      if (error) throw error;
      fetchData();
      toast.success("Pet approved successfully");
    } catch (err: any) {
      console.error("Error approving pet:", err);
      toast.error("Failed to approve pet: " + (err.message || "Unknown error"));
    }
  };

  const handleRejectPet = async (petId: string) => {
    try {
      const { error } = await supabase.from("pets").delete().eq("id", petId);
      if (error) throw error;
      fetchData();
      toast.success("Pet rejected and deleted");
    } catch (err: any) {
      console.error("Error rejecting pet:", err);
      toast.error("Failed to reject pet: " + (err.message || "Unknown error"));
    }
  };

  const filtered = pets.filter((pet) => {
    const matchesSearch =
      pet.name.toLowerCase().includes(search.toLowerCase()) ||
      pet.householdName.toLowerCase().includes(search.toLowerCase());
    const matchesSpecies = speciesFilter === "All Species" || pet.species === speciesFilter;
    const matchesStatus = statusFilter === "All Status" || pet.status === statusFilter;
    return matchesSearch && matchesSpecies && matchesStatus;
  }).sort((a, b) => {
    switch (sortBy) {
      case "name_asc": return a.name.localeCompare(b.name);
      case "name_desc": return b.name.localeCompare(a.name);
      case "created_at_asc": return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      case "created_at_desc": default: return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    }
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedPets = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <>
      {cropImageSrc && (
        <ImageCropper
          imageSrc={cropImageSrc}
          onCropComplete={(croppedFile) => {
            if (cropType === "register") {
              setRegisterImageFile(croppedFile);
              setRegisterImagePreview(URL.createObjectURL(croppedFile));
            } else if (cropType === "edit") {
              setEditImageFile(croppedFile);
              setEditImagePreview(URL.createObjectURL(croppedFile));
            }
            setCropImageSrc("");
            setCropType(null);
          }}
          onCancel={() => {
            setCropImageSrc("");
            setCropType(null);
            // Reset input values (handled implicitly for next click)
          }}
        />
      )}
      <Header
        title="Pet Registry"
        description="View and filter all registered pets across Barangay Carmona"
      />
      <div className="flex-1 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                placeholder="Search pets or owners..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <div className="flex gap-3 w-full sm:w-auto items-center">
              <Select value={speciesFilter} onValueChange={(val) => setSpeciesFilter(val || "")}>
                <SelectTrigger className="w-full sm:w-36 h-10 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Species">All Species</SelectItem>
                  <SelectItem value="Dog">Dogs</SelectItem>
                  <SelectItem value="Cat">Cats</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "")}>
                <SelectTrigger className="w-full sm:w-36 h-10 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Status">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Deceased">Deceased</SelectItem>
                  <SelectItem value="Relocated">Relocated</SelectItem>
                  <SelectItem value="Pending Approval">Pending Approval</SelectItem>
                </SelectContent>
              </Select>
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

              {/* View Switcher Toggle */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5 shrink-0 self-stretch sm:self-auto h-10">
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`h-8 w-8 rounded-md ${
                    viewMode === "table"
                      ? "bg-brand text-white hover:bg-brand hover:text-white"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                  title="Table View"
                >
                  <List size={16} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => setViewMode("card")}
                  className={`h-8 w-8 rounded-md ${
                    viewMode === "card"
                      ? "bg-brand text-white hover:bg-brand hover:text-white"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                  title="Card View"
                >
                  <LayoutGrid size={16} />
                </Button>
              </div>
            </div>
          </div>

          {userRole !== "Member" && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className={`transition-colors ${statusFilter === "Pending Approval" ? "bg-amber-500/20 text-amber-400 border-amber-500/50" : "bg-white/5 border-white/10 text-white hover:bg-white/10"}`}
                onClick={() => {
                  if (statusFilter === "Pending Approval") {
                    setStatusFilter(prevStatusFilter);
                  } else {
                    setPrevStatusFilter(statusFilter);
                    setStatusFilter("Pending Approval");
                  }
                }}
              >
                <ClipboardCheck size={16} className="mr-2" />
                For Approval
              </Button>
              <Button 
                className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
                onClick={() => setDialogOpen(true)}
              >
                <Plus size={16} className="mr-2" />
                Add Pet
              </Button>
            </div>
          )}

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white p-6">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-white/90">
                  Register New Pet
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleRegister}
                className="space-y-5"
              >
                {/* Photo Upload Zone */}
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Photo</Label>
                  <div className="flex items-center gap-4">
                    {registerImagePreview ? (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/10 bg-zinc-950 shrink-0 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={registerImagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCropType("register");
                              setCropImageSrc(registerImagePreview);
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-white transition-colors"
                            title="Crop Image"
                          >
                            <Crop size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRegisterImageFile(null);
                              setRegisterImagePreview("");
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-destructive transition-colors"
                            title="Remove Image"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="register-photo-upload"
                        className="w-20 h-20 rounded-lg border border-dashed border-white/20 hover:border-brand/40 bg-white/5 hover:bg-white/10 flex flex-col items-center justify-center text-white/40 hover:text-white/70 cursor-pointer transition-colors shrink-0"
                      >
                        <Camera size={20} />
                        <span className="text-[10px] mt-1">Upload</span>
                        <input
                          type="file"
                          id="register-photo-upload"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setCropType("register");
                              setCropImageSrc(URL.createObjectURL(file));
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>
                    )}
                    <div className="text-xs text-white/40 space-y-1">
                      <p className="font-medium text-white/60">Upload a pet image</p>
                      <p>Support format: PNG, JPG, JPEG, WEBP.</p>
                      <p>Recommended square aspect ratio.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Name</Label>
                  <Input
                    placeholder="e.g. Bantay"
                    className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Species</Label>
                    <Select
                      value={formData.species}
                      onValueChange={(val) => setFormData({ ...formData, species: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dog">Dog</SelectItem>
                        <SelectItem value="Cat">Cat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Gender</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(val) => setFormData({ ...formData, gender: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Breed</Label>
                  <Input
                    placeholder="e.g. Aspin, Puspin"
                    className="border-white/10 bg-white/5 text-white w-full h-11 focus-visible:ring-brand focus-visible:border-brand transition-all"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Household</Label>
                  <Select
                    value={formData.household_id}
                    onValueChange={(val) => setFormData({ ...formData, household_id: val || "" })}
                    required
                  >
                    <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                      <SelectValue placeholder="Select household" />
                    </SelectTrigger>
                    <SelectContent>
                      {households.map((h) => (
                        <SelectItem key={h.id} value={h.id}>
                          {h.head_of_family}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10 h-11 px-6"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-brand hover:bg-brand-light text-white h-11 px-6 font-semibold shadow-lg shadow-brand/20 transition-all"
                    disabled={submitting}
                  >
                    {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    Register Pet
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white p-6">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl font-bold text-white/90 flex items-center justify-between">
                  <span>Edit Pet Details</span>
                  {editFormData.id && (
                    <span className="font-mono text-xs text-white/40 bg-white/5 border border-white/10 px-2 py-0.5 rounded mr-4 font-normal">
                      {editFormData.id}
                    </span>
                  )}
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleUpdatePet}
                className="space-y-5"
              >
                {/* Photo Upload Zone */}
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Photo</Label>
                  <div className="flex items-center gap-4">
                    {editImagePreview ? (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/10 bg-zinc-950 shrink-0 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={editImagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCropType("edit");
                              setCropImageSrc(editImagePreview);
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-white transition-colors"
                            title="Crop Image"
                          >
                            <Crop size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditImageFile(null);
                              setEditImagePreview("");
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-destructive transition-colors"
                            title="Remove Image"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="edit-photo-upload"
                        className="w-20 h-20 rounded-lg border border-dashed border-white/20 hover:border-brand/40 bg-white/5 hover:bg-white/10 flex flex-col items-center justify-center text-white/40 hover:text-white/70 cursor-pointer transition-colors shrink-0"
                      >
                        <Camera size={20} />
                        <span className="text-[10px] mt-1">Upload</span>
                        <input
                          type="file"
                          id="edit-photo-upload"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setCropType("edit");
                              setCropImageSrc(URL.createObjectURL(file));
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>
                    )}
                    <div className="text-xs text-white/40 space-y-1">
                      <p className="font-medium text-white/60">Upload a pet image</p>
                      <p>Support format: PNG, JPG, JPEG, WEBP.</p>
                      <p>Recommended square aspect ratio.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Name</Label>
                  <Input
                    placeholder="e.g. Bantay"
                    className="border-white/10 bg-white/5 text-white w-full h-11 focus-visible:ring-brand focus-visible:border-brand transition-all"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Species</Label>
                    <Select
                      value={editFormData.species}
                      onValueChange={(val) => setEditFormData({ ...editFormData, species: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dog">Dog</SelectItem>
                        <SelectItem value="Cat">Cat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Gender</Label>
                    <Select
                      value={editFormData.gender}
                      onValueChange={(val) => setEditFormData({ ...editFormData, gender: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Breed</Label>
                  <Input
                    placeholder="e.g. Aspin, Puspin"
                    className="border-white/10 bg-white/5 text-white w-full h-11 focus-visible:ring-brand focus-visible:border-brand transition-all"
                    value={editFormData.breed}
                    onChange={(e) => setEditFormData({ ...editFormData, breed: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Household</Label>
                  <Select
                    value={editFormData.household_id}
                    onValueChange={(val) => setEditFormData({ ...editFormData, household_id: val || "" })}
                    required
                  >
                    <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                      <SelectValue placeholder="Select household" />
                    </SelectTrigger>
                    <SelectContent>
                      {households.map((h) => (
                        <SelectItem key={h.id} value={h.id}>
                          {h.head_of_family}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Status</Label>
                  <Select
                    value={editFormData.status}
                    onValueChange={(val) => setEditFormData({ ...editFormData, status: val || "" })}
                    required
                  >
                    <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Deceased">Deceased</SelectItem>
                      <SelectItem value="Relocated">Relocated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditDialogOpen(false)}
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10 h-11 px-6"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-brand hover:bg-brand-light text-white h-11 px-6 font-semibold shadow-lg shadow-brand/20 transition-all"
                    disabled={submitting}
                  >
                    {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                    Save Changes
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white/90">
                  Delete Pet
                </DialogTitle>
              </DialogHeader>
              <div className="py-4 text-white/70">
                Are you sure you want to delete this pet? This action cannot be undone and will remove all associated vaccination records.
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

        <p className="text-sm text-white/50">
          Showing <span className="font-semibold text-white/90">
            {filtered.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </span> - <span className="font-semibold text-white/90">
            {Math.min(currentPage * itemsPerPage, filtered.length)}
          </span> of <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          pet{filtered.length !== 1 ? "s" : ""}
        </p>

        {viewMode === "table" ? (
          <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
                    Pet Profile
                  </TableHead>
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                    Breed / Gender
                  </TableHead>
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                    Household
                  </TableHead>
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                    Status
                  </TableHead>
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                    Vaccine
                  </TableHead>
                  <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right pr-6">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                      <Loader2 size={24} className="animate-spin text-brand mx-auto mb-2" />
                      <p className="text-white/50">Loading pets...</p>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-white/50">
                      No pets found. Register one above to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedPets.map((pet) => (
                    <TableRow 
                      key={pet.id} 
                      className="border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => setViewPet(pet)}
                    >
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border shrink-0 overflow-hidden ${
                              pet.species === "Dog"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                            }`}
                          >
                            {pet.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={pet.image_url} alt={pet.name} className="w-full h-full object-cover" />
                            ) : pet.species === "Dog" ? (
                              <Dog size={16} />
                            ) : (
                              <Cat size={16} />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-white/90">{pet.name}</span>
                              {pet.id && (
                                <span className="font-mono text-[10px] text-white/60 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded leading-none">
                                  {pet.id}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-white/50">{pet.species}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-white/80">{pet.breed || "—"}</p>
                        <p className="text-[11px] text-white/50">{pet.gender}</p>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/households/${pet.household_id}`}
                          className="text-sm font-medium text-brand-light hover:underline flex items-center gap-1.5"
                        >
                          {pet.householdName}
                        </Link>
                        <div className="flex items-center gap-1 text-[11px] text-white/40 mt-0.5">
                          <MapPin size={10} />
                          {pet.purok}
                        </div>
                        <p className="text-[11px] text-white/50 mt-1">{pet.contactNumber}</p>
                        <p className="text-[11px] text-white/50">{pet.emailAddress}</p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            pet.status === "Active"
                              ? "bg-brand/10 text-brand border-brand/20"
                              : pet.status === "Deceased"
                              ? "bg-destructive/10 text-destructive border-destructive/20"
                              : "bg-white/10 text-white/50 border-white/20"
                          }`}
                        >
                          {pet.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm text-white/80">{pet.latestVaccine}</span>
                            {pet.allVaccines && pet.allVaccines.length > 1 && (
                              <span className="text-[10px] font-medium bg-white/10 text-white/70 px-1.5 py-0.5 rounded leading-none">
                                +{pet.allVaccines.length - 1}
                              </span>
                            )}
                          </div>
                          {pet.vaccineStatus === "Scheduled" && pet.vaccineScheduled ? (
                            <span className="text-[11px] text-white/50">Scheduled: {new Date(pet.vaccineScheduled).toLocaleDateString()}</span>
                          ) : pet.vaccineStatus === "Pending Approval" ? (
                            <span className="text-[11px] text-white/50">Pending Approval</span>
                          ) : pet.vaccineExpiry ? (
                            <span className="text-[11px] text-white/50">Exp: {new Date(pet.vaccineExpiry).toLocaleDateString()}</span>
                          ) : null}
                          {pet.vaccineStatus && pet.vaccineStatus !== "No Record" && (
                            <StatusBadge status={pet.vaccineStatus} />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          {userRole !== "Member" && pet.status === "Pending Approval" ? (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApprovePet(pet.id)}
                                className="text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-400"
                              >
                                Approve
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRejectPet(pet.id)}
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <>
                              {userRole !== "Member" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditOpen(pet)}
                                  className="h-8 w-8 text-white/50 hover:text-brand hover:bg-brand/10"
                                >
                                  <Edit size={15} />
                                </Button>
                              )}
                              {userRole !== "Member" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setDeleteTarget(pet.id);
                                    setDeleteDialogOpen(true);
                                  }}
                                  className="h-8 w-8 text-white/50 hover:text-destructive"
                                >
                                  <Trash2 size={15} />
                                </Button>
                              )}
                            </>
                          )}
                          <Link href={`/vaccinations?pet=${pet.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-medical-blue hover:bg-medical-blue/10 hover:text-medical-blue"
                            >
                              <Syringe size={14} className="mr-1.5" />
                              Vaccines
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        ) : (
          /* Card View Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-10">
                <Loader2 size={24} className="animate-spin text-brand mx-auto mb-2" />
                <p className="text-white/50">Loading pets...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="col-span-full text-center py-10 text-white/50 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                No registered pets found matching search filters.
              </div>
            ) : (
              paginatedPets.map((pet) => (
                <Card 
                  key={pet.id} 
                  className={cn(
                    "w-full max-w-[300px] mx-auto sm:mx-0 bg-white/[0.03] border backdrop-blur-sm overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-lg hover:shadow-black/20 cursor-pointer",
                    pet.status === "Pending Approval"
                      ? "opacity-60 grayscale-[30%] border-white/5 hover:opacity-100 hover:grayscale-0"
                      : "border-white/[0.06] hover:border-brand/30"
                  )}
                  onClick={() => setViewPet(pet)}
                >
                  {/* Photo Header */}
                  <div className="relative aspect-square w-full bg-zinc-950 flex items-center justify-center overflow-hidden border-b border-white/[0.06]">
                    {pet.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={pet.image_url}
                        alt={pet.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#0f2a16]/40 to-zinc-900 flex flex-col items-center justify-center text-white/20 gap-2">
                        {pet.species === "Dog" ? (
                          <Dog size={48} className="stroke-[1.5]" />
                        ) : (
                          <Cat size={48} className="stroke-[1.5]" />
                        )}
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-white/30">
                          No Photo
                        </span>
                      </div>
                    )}
                    
                    {/* Status Badge overlay */}
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant="outline"
                        className={`text-xs backdrop-blur-md font-medium border ${
                          pet.status === "Active"
                            ? "bg-brand/20 text-brand border-brand/30"
                            : pet.status === "Deceased"
                            ? "bg-destructive/20 text-destructive border-destructive/30"
                            : "bg-white/10 text-white/70 border-white/20"
                        }`}
                      >
                        {pet.status}
                      </Badge>
                    </div>

                    {/* Species Badge overlay */}
                    <div className="absolute top-3 left-3">
                      <Badge
                        variant="outline"
                        className="bg-zinc-950/85 text-zinc-100 border-zinc-800/80 text-[10px] uppercase font-bold backdrop-blur-xs shadow-md"
                      >
                        {pet.species}
                      </Badge>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="pt-3 px-5 pb-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {/* Name & ID */}
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="text-xl font-bold text-white group-hover:text-brand-light transition-colors truncate tracking-tight">
                          {pet.name}
                        </h4>
                        {pet.id && (
                          <span className="font-mono text-xs text-white/60 bg-white/5 border border-white/10 px-2 py-1 rounded-md leading-none shrink-0 font-medium shadow-sm">
                            {pet.id}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-white/50 font-medium">
                        {pet.species} &bull; {pet.breed ? `${pet.breed} • ` : ""}{pet.gender}
                      </p>

                      <div className="border-t border-white/[0.06] pt-3.5 space-y-2.5 text-[11px]">
                        {/* Owner / Household */}
                        <div className="flex items-center gap-2 text-white/80">
                          <User size={13} className="text-brand-light/75 shrink-0" />
                          <span className="text-white/40">Owner:</span>
                          <Link
                            href={`/households/${pet.household_id}`}
                            className="font-semibold text-brand-light hover:text-brand hover:underline truncate"
                          >
                            {pet.householdName}
                          </Link>
                        </div>

                        {/* Contact Info */}
                        <div className="flex items-center gap-2 text-white/80">
                          <Phone size={13} className="text-amber-500/85 shrink-0" />
                          <span className="text-white/40">Contact:</span>
                          <span className="text-white/70 font-mono text-[10px]">
                            {pet.contactNumber}
                          </span>
                        </div>

                        {/* Email Info */}
                        <div className="flex items-center gap-2 text-white/80">
                          <Mail size={13} className="text-sky-400/80 shrink-0" />
                          <span className="text-white/40">Email:</span>
                          <span className="text-white/70 truncate" title={pet.emailAddress}>
                            {pet.emailAddress}
                          </span>
                        </div>

                        {/* Address */}
                        <div className="flex items-start gap-2 text-white/80">
                          <MapPin size={13} className="text-[#0092D4]/85 shrink-0 mt-0.5" />
                          <span className="text-white/40">Address:</span>
                          <span className="text-white/70 truncate" title={pet.purok}>
                            {pet.purok}
                          </span>
                        </div>

                        {/* Vaccination Info */}
                        <div className="flex items-start gap-2 text-white/80 pt-1">
                          <Syringe size={13} className="text-medical-blue shrink-0 mt-1" />
                          <div className="flex flex-col w-full overflow-hidden">
                            {pet.allVaccines && pet.allVaccines.length > 0 ? (
                              <DraggableVaccineList vaccines={pet.allVaccines} />
                            ) : (
                              <div className="flex flex-col mt-0.5">
                                <span className="text-white/70 truncate font-medium">No Record</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]" onClick={(e) => e.stopPropagation()}>
                      {userRole !== "Member" && pet.status === "Pending Approval" ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApprovePet(pet.id)}
                            className="flex-1 text-xs text-emerald-500 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/40 transition-all"
                          >
                            <ClipboardCheck size={13} className="mr-1.5" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRejectPet(pet.id)}
                            className="flex-1 text-xs text-destructive border-destructive/20 bg-destructive/5 hover:bg-destructive/15 hover:text-destructive hover:border-destructive/40 transition-all"
                          >
                            <Trash2 size={13} className="mr-1.5" />
                            Reject
                          </Button>
                        </>
                      ) : (
                        <>
                          <Link href={`/vaccinations?pet=${pet.id}`} className="flex-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full text-xs text-medical-blue border-medical-blue/20 bg-medical-blue/5 hover:bg-medical-blue/15 hover:text-medical-blue hover:border-medical-blue/40 transition-all"
                            >
                              <Syringe size={13} className="mr-1.5" />
                              Vaccines
                            </Button>
                          </Link>
                          {userRole !== "Member" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditOpen(pet)}
                              className="text-xs text-white/60 border-white/10 hover:border-white/20 hover:text-white hover:bg-white/5 transition-all"
                            >
                              <Edit size={13} className="mr-1.5" />
                              Edit
                            </Button>
                          )}
                          {userRole !== "Member" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setDeleteTarget(pet.id);
                                setDeleteDialogOpen(true);
                              }}
                              className="text-xs text-destructive border-destructive/20 hover:border-destructive/40 hover:text-destructive hover:bg-destructive/10 transition-all"
                            >
                              <Trash2 size={13} className="mr-1.5" />
                              Delete
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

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

      {/* View Pet Dialog */}
      <Dialog open={!!viewPet} onOpenChange={(open) => !open && setViewPet(null)}>
        <DialogContent className="sm:max-w-2xl bg-[#0a1f10]/95 backdrop-blur-xl border-white/10 text-white p-0 overflow-hidden">
          {viewPet && (
            <div className="flex flex-col md:flex-row">
              {/* Pet Photo - Left Side on Desktop, Top on Mobile */}
              <div className="w-full md:w-2/5 aspect-square md:aspect-auto bg-zinc-950 relative flex items-center justify-center shrink-0">
                {viewPet.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={viewPet.image_url} alt={viewPet.name} className="w-full h-full object-cover" />
                ) : viewPet.species === "Dog" ? (
                  <Dog size={64} className="text-amber-500/20" />
                ) : (
                  <Cat size={64} className="text-purple-500/20" />
                )}
                <div className="absolute top-4 right-4 md:left-4 md:right-auto">
                  <Badge
                    variant="outline"
                    className={`text-xs backdrop-blur-md font-medium border ${
                      viewPet.status === "Active"
                        ? "bg-brand/20 text-brand border-brand/30"
                        : viewPet.status === "Deceased"
                        ? "bg-destructive/20 text-destructive border-destructive/30"
                        : "bg-white/10 text-white/70 border-white/20"
                    }`}
                  >
                    {viewPet.status}
                  </Badge>
                </div>
              </div>

              {/* Pet Details - Right Side */}
              <div className="p-6 md:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h2 className="text-3xl font-bold text-white/90">{viewPet.name}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs bg-white/5 border-white/10">{viewPet.id}</Badge>
                        <span className="text-sm text-white/50">{viewPet.species} • {viewPet.breed || "Unknown Breed"} • {viewPet.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">Owner Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-white/80">
                        <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand shrink-0">
                          <User size={14} />
                        </div>
                        <div>
                          <p className="text-xs text-white/40">Owner Name</p>
                          <p className="font-medium text-sm">{viewPet.householdName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-white/80">
                        <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                          <Phone size={14} />
                        </div>
                        <div>
                          <p className="text-xs text-white/40">Contact Number</p>
                          <p className="font-mono text-sm">{viewPet.contactNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-white/80">
                        <div className="w-8 h-8 rounded-full bg-sky-400/10 flex items-center justify-center text-sky-400 shrink-0">
                          <Mail size={14} />
                        </div>
                        <div>
                          <p className="text-xs text-white/40">Email Address</p>
                          <p className="text-sm truncate max-w-[200px]" title={viewPet.emailAddress}>{viewPet.emailAddress}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 text-white/80 mt-2 bg-white/[0.02] p-3 rounded-lg border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin size={14} className="text-[#0092D4]" />
                          <p className="text-xs text-white/40">Registered Address</p>
                        </div>
                        <p className="text-sm leading-relaxed text-white/70">{viewPet.purok}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-6 border-t border-white/10">
                  <Link href={`/vaccinations?pet=${viewPet.id}`} className="flex-1">
                    <Button className="w-full bg-medical-blue hover:bg-medical-blue/90 text-white shadow-lg shadow-medical-blue/20">
                      <Syringe size={16} className="mr-2" />
                      Manage Vaccines
                    </Button>
                  </Link>
                  {userRole !== "Member" && (
                    <Button 
                      variant="outline" 
                      className="bg-white/5 hover:bg-white/10 border-white/10 text-white"
                      onClick={() => {
                        setViewPet(null);
                        handleEditOpen(viewPet);
                      }}
                    >
                      <Edit size={16} />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
