"use client";

import { use, useEffect, useState } from "react";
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
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Calendar,
  Plus,
  Dog,
  Cat,
  Syringe,
  Edit,
  Trash2,
  Loader2,
  AlertCircle,
  FileX,
} from "lucide-react";
import {
  getVaccinationStatus,
  formatDate,
  getStatusColor,
} from "@/lib/vaccination-utils";
import type { VaccinationStatus } from "@/types/database";
import { createClient } from "@/utils/supabase/client";

function StatusBadge({ status }: { status: VaccinationStatus }) {
  const colors = getStatusColor(status);
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} font-medium text-xs`}
    >
      {status}
    </Badge>
  );
}

export default function HouseholdDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  
  const [data, setData] = useState<any>(null);
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addPetOpen, setAddPetOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  const supabase = createClient();

  const [formData, setFormData] = useState({
    name: "",
    species: "",
    gender: "",
    breed: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: hhData, error: hhError } = await supabase
        .from("households")
        .select("*")
        .eq("id", id)
        .single();
      
      if (hhError) throw hhError;
      setData(hhData);

      const { data: petsData, error: petsError } = await supabase
        .from("pets")
        .select(`
          *,
          vaccination_records ( expiration_date )
        `)
        .eq("household_id", id);
      
      if (petsError) throw petsError;
      
      // Calculate latest vaccine status
      const formattedPets = (petsData || []).map((p: any) => {
        let latestExpiry = null;
        if (p.vaccination_records && p.vaccination_records.length > 0) {
          const records = p.vaccination_records.sort((a: any, b: any) => 
            new Date(b.expiration_date).getTime() - new Date(a.expiration_date).getTime()
          );
          latestExpiry = records[0].expiration_date;
        }
        return {
          ...p,
          vaccineExpiry: latestExpiry
        };
      });

      setPets(formattedPets);
    } catch (err) {
      console.error("Error fetching household details:", err);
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
  }, [id]);

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const petId = "CAR-P" + Math.floor(1000 + Math.random() * 9000);

      const { error } = await supabase.from("pets").insert({
        id: petId,
        name: formData.name,
        species: formData.species,
        breed: formData.breed,
        gender: formData.gender,
        household_id: id,
        status: "Active"
      });

      if (error) throw error;

      setAddPetOpen(false);
      setFormData({ name: "", species: "", gender: "", breed: "" });
      fetchData();
    } catch (err) {
      console.error("Error adding pet:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header title="Household Details" description="Loading profile..." />
        <div className="flex-1 p-6 flex justify-center py-20">
          <Loader2 size={32} className="animate-spin text-brand" />
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Header title="Household Details" description="Profile not found" />
        <div className="flex-1 p-6">
          <p className="text-white/50">Could not load household data.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Household Details"
        description={`Profile for ${data.head_of_family}`}
      />
      <div className="flex-1 p-6 space-y-6">
        {/* Back Link */}
        <Link
          href="/households"
          className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-brand-light transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Households
        </Link>

        {/* Household Info Card */}
        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm shadow-sm">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-white/90">
                  {data.head_of_family}
                </h2>
                <div className="flex flex-wrap gap-4 text-sm text-white/80">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-white/40" />
                    {data.address}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone size={14} className="text-white/40" />
                    {data.contact_number || "—"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <User size={14} className="text-white/40" />
                    Registered by {data.registered_by || "Unknown"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-white/40" />
                    {formatDate(data.created_at)}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pets Section */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white/90 flex items-center gap-2">
            Registered Pets
            <Badge className="bg-brand text-white border-0">
              {pets.length}
            </Badge>
          </h3>
          {userRole !== "Member" && (
            <Button 
              className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
              onClick={() => setAddPetOpen(true)}
            >
              <Plus size={16} className="mr-2" />
              Add Pet
            </Button>
          )}
          <Dialog open={addPetOpen} onOpenChange={setAddPetOpen}>
            <DialogContent className="sm:max-w-md bg-[#0f2a16] border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-white/90">
                  Add Pet to {data.head_of_family}
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleAddPet}
                className="space-y-4 mt-2"
              >
                <div className="space-y-2">
                  <Label className="text-white/90">Pet Name</Label>
                  <Input
                    placeholder="e.g. Bantay"
                    className="border-white/10 bg-white/5 text-white"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/90">Species</Label>
                    <Select
                      value={formData.species}
                      onValueChange={(val) => setFormData({ ...formData, species: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dog">Dog</SelectItem>
                        <SelectItem value="Cat">Cat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/90">Gender</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(val) => setFormData({ ...formData, gender: val || "" })}
                      required
                    >
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white">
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
                  <Label className="text-white/90">Breed</Label>
                  <Input
                    placeholder="e.g. Aspin, Puspin, Shih Tzu"
                    className="border-white/10 bg-white/5 text-white w-full"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddPetOpen(false)}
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
                    Add Pet
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
                  Pet
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Breed
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Gender
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Vaccine Status
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-white/50">
                    No pets registered for this household.
                  </TableCell>
                </TableRow>
              ) : (
                pets.map((pet) => {
                  const vacStatus = pet.vaccineExpiry
                    ? getVaccinationStatus(pet.vaccineExpiry)
                    : ("No Record" as VaccinationStatus);
                  return (
                    <TableRow
                      key={pet.id}
                      className="border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                              pet.species === "Dog"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                            }`}
                          >
                            {pet.species === "Dog" ? (
                              <Dog size={16} />
                            ) : (
                              <Cat size={16} />
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-white/90">{pet.name}</span>
                            {pet.id && (
                              <span className="font-mono text-[10px] text-white/60 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded leading-none">
                                {pet.id}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-white/80">
                        {pet.breed || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-white/80">
                        {pet.gender}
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
                        <StatusBadge status={vacStatus} />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/vaccinations?pet=${pet.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-white/50 hover:text-medical-blue hover:bg-medical-blue/10"
                            >
                              <Syringe size={15} />
                            </Button>
                          </Link>
                          {userRole !== "Member" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-white/50 hover:text-brand hover:bg-brand/10"
                              >
                                <Edit size={15} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-white/50 hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 size={15} />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
