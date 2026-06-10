"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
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
import { Search, Dog, Cat, Syringe, MapPin, Plus, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function PetsPage() {
  const [pets, setPets] = useState<any[]>([]);
  const [households, setHouseholds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    species: "",
    breed: "",
    gender: "",
    household_id: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch pets
      const { data: petsData, error: petsError } = await supabase
        .from("pets")
        .select(`
          *,
          households ( id, head_of_family, address )
        `)
        .order("created_at", { ascending: false });

      if (petsError) throw petsError;
      
      const formattedPets = (petsData || []).map((p: any) => ({
        ...p,
        householdName: p.households?.head_of_family || "Unknown",
        purok: p.households?.address || "Unknown",
      }));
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
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const id = "CAR-P" + Math.floor(1000 + Math.random() * 9000);

      const { error } = await supabase.from("pets").insert({
        id,
        name: formData.name,
        species: formData.species,
        breed: formData.breed,
        gender: formData.gender,
        household_id: formData.household_id,
        status: "Active"
      });

      if (error) throw error;

      setDialogOpen(false);
      setFormData({ name: "", species: "", breed: "", gender: "", household_id: "" });
      fetchData();
    } catch (err) {
      console.error("Error creating pet:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = pets.filter((pet) => {
    const matchesSearch =
      pet.name.toLowerCase().includes(search.toLowerCase()) ||
      pet.householdName.toLowerCase().includes(search.toLowerCase());
    const matchesSpecies = speciesFilter === "All" || pet.species === speciesFilter;
    const matchesStatus = statusFilter === "All" || pet.status === statusFilter;
    return matchesSearch && matchesSpecies && matchesStatus;
  });

  return (
    <>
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
            <div className="flex gap-3 w-full sm:w-auto">
              <Select value={speciesFilter} onValueChange={(val) => setSpeciesFilter(val || "")}>
                <SelectTrigger className="w-full sm:w-36 h-10 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Species</SelectItem>
                  <SelectItem value="Dog">Dogs</SelectItem>
                  <SelectItem value="Cat">Cats</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "")}>
                <SelectTrigger className="w-full sm:w-36 h-10 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Deceased">Deceased</SelectItem>
                  <SelectItem value="Relocated">Relocated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
            onClick={() => setDialogOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Register Pet
          </Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-white/90">
                  Register New Pet
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleRegister}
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
                      onValueChange={(val) => setFormData({ ...formData, species: val })}
                      required
                    >
                      <SelectTrigger className="border-white/10 bg-white/5 text-white">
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
                      onValueChange={(val) => setFormData({ ...formData, gender: val })}
                      required
                    >
                      <SelectTrigger className="border-white/10 bg-white/5 text-white">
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
                    placeholder="e.g. Aspin, Puspin"
                    className="border-white/10 bg-white/5 text-white"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/90">Household</Label>
                  <Select
                    value={formData.household_id}
                    onValueChange={(val) => setFormData({ ...formData, household_id: val })}
                    required
                  >
                    <SelectTrigger className="border-white/10 bg-white/5 text-white">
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
                    Register Pet
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <p className="text-sm text-white/50">
          Showing <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          pet{filtered.length !== 1 ? "s" : ""}
        </p>

        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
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
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right">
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
                filtered.map((pet) => (
                  <TableRow key={pet.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border ${
                            pet.species === "Dog"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                              : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                          }`}
                        >
                          {pet.species === "Dog" ? <Dog size={16} /> : <Cat size={16} />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white/90">{pet.name}</p>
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
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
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
      </div>
    </>
  );
}
