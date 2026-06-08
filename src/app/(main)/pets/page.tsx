"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, PawPrint, Dog, Cat, Syringe, Eye, MapPin } from "lucide-react";

// Demo data
const demoPets = [
  {
    id: "p1",
    name: "Bantay",
    species: "Dog",
    breed: "Aspin",
    gender: "Male",
    status: "Active",
    householdName: "Juan Garcia",
    purok: "Purok 1 - Sampaguita",
  },
  {
    id: "p2",
    name: "Whitey",
    species: "Dog",
    breed: "Shih Tzu",
    gender: "Female",
    status: "Active",
    householdName: "Maria Santos",
    purok: "Purok 2 - Rosal",
  },
  {
    id: "p3",
    name: "Muning",
    species: "Cat",
    breed: "Puspin",
    gender: "Female",
    status: "Active",
    householdName: "Ana Cruz",
    purok: "Purok 1 - Sampaguita",
  },
  {
    id: "p4",
    name: "Brownie",
    species: "Dog",
    breed: "Aspin",
    gender: "Male",
    status: "Deceased",
    householdName: "Pedro Reyes",
    purok: "Purok 3 - Dahlia",
  },
  {
    id: "p5",
    name: "Mimiyuuuh",
    species: "Cat",
    breed: "Persian",
    gender: "Female",
    status: "Relocated",
    householdName: "Ricardo Mendoza",
    purok: "Purok 4 - Ilang-Ilang",
  },
];

export default function PetsPage() {
  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = demoPets.filter((pet) => {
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
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 w-full max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Search pets or owners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 bg-white border-muted-green/40"
            />
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Select value={speciesFilter} onValueChange={(val) => setSpeciesFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-36 h-10 bg-white border-muted-green/40">
                <SelectValue placeholder="Species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Species</SelectItem>
                <SelectItem value="Dog">Dogs</SelectItem>
                <SelectItem value="Cat">Cats</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-36 h-10 bg-white border-muted-green/40">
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

        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-dark-olive">{filtered.length}</span>{" "}
          pet{filtered.length !== 1 ? "s" : ""}
        </p>

        <Card className="border border-border/60 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Pet Profile
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Breed / Gender
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Household
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pet) => (
                <TableRow key={pet.id} className="hover:bg-brand-50/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                          pet.species === "Dog"
                            ? "bg-amber-50 text-amber-600 border border-amber-100"
                            : "bg-purple-50 text-purple-600 border border-purple-100"
                        }`}
                      >
                        {pet.species === "Dog" ? <Dog size={16} /> : <Cat size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-dark-olive">{pet.name}</p>
                        <p className="text-[11px] text-muted-foreground">{pet.species}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-dark-olive">{pet.breed || "—"}</p>
                    <p className="text-[11px] text-muted-foreground">{pet.gender}</p>
                  </TableCell>
                  <TableCell>
                    <Link
                      href="/households/1"
                      className="text-sm font-medium text-brand hover:underline flex items-center gap-1.5"
                    >
                      {pet.householdName}
                    </Link>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <MapPin size={10} />
                      {pet.purok}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        pet.status === "Active"
                          ? "bg-brand-50 text-brand border-brand/20"
                          : pet.status === "Deceased"
                          ? "bg-red-50 text-destructive border-destructive/20"
                          : "bg-muted text-muted-foreground border-muted-foreground/20"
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
                          className="text-medical-blue hover:bg-blue-50"
                        >
                          <Syringe size={14} className="mr-1.5" />
                          Vaccines
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
