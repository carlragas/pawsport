"use client";

import { use } from "react";
import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  DialogTrigger,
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
} from "lucide-react";
import {
  getVaccinationStatus,
  getDaysUntilExpiry,
  formatDate,
  getStatusColor,
} from "@/lib/vaccination-utils";
import type { VaccinationStatus } from "@/types/database";

// Demo household detail
const householdData = {
  id: "1",
  head_of_family: "Juan Garcia",
  address_purok: "Purok 1 - Sampaguita",
  contact_number: "09171234567",
  registered_by: "CPE-F001",
  created_at: "2026-05-01T08:00:00Z",
};

const householdPets = [
  {
    id: "p1",
    name: "Bantay",
    species: "Dog" as const,
    breed: "Aspin",
    gender: "Male" as const,
    status: "Active" as const,
    lastVaccine: "2026-05-15",
    vaccineExpiry: "2027-05-15",
  },
  {
    id: "p2",
    name: "Whitey",
    species: "Dog" as const,
    breed: "Shih Tzu",
    gender: "Female" as const,
    status: "Active" as const,
    lastVaccine: "2026-04-01",
    vaccineExpiry: "2026-06-20",
  },
  {
    id: "p3",
    name: "Muning",
    species: "Cat" as const,
    breed: "Puspin",
    gender: "Female" as const,
    status: "Active" as const,
    lastVaccine: "2025-10-05",
    vaccineExpiry: "2026-04-05",
  },
];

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
  const [addPetOpen, setAddPetOpen] = useState(false);
  const data = householdData; // In production: fetch by id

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
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Households
        </Link>

        {/* Household Info Card */}
        <Card className="border border-border/60 shadow-sm">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-dark-olive">
                  {data.head_of_family}
                </h2>
                <div className="flex flex-wrap gap-4 text-sm text-dark-olive">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-muted-foreground" />
                    {data.address_purok}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone size={14} className="text-muted-foreground" />
                    {data.contact_number}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <User size={14} className="text-muted-foreground" />
                    Registered by {data.registered_by}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-muted-foreground" />
                    {formatDate(data.created_at)}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                className="border-medical-blue text-medical-blue hover:bg-blue-50"
              >
                <Edit size={14} className="mr-2" />
                Edit
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pets Section */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-dark-olive flex items-center gap-2">
            Registered Pets
            <Badge className="bg-brand text-white border-0">
              {householdPets.length}
            </Badge>
          </h3>
          <Button 
            className="bg-brand hover:bg-brand-light text-white shadow-md shadow-brand/20"
            onClick={() => setAddPetOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Add Pet
          </Button>
          <Dialog open={addPetOpen} onOpenChange={setAddPetOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-dark-olive">
                  Add Pet to {data.head_of_family}
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAddPetOpen(false);
                }}
                className="space-y-4 mt-2"
              >
                <div className="space-y-2">
                  <Label className="text-dark-olive">Pet Name</Label>
                  <Input
                    placeholder="e.g. Bantay"
                    className="border-muted-green/40"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-dark-olive">Species</Label>
                    <Select>
                      <SelectTrigger className="border-muted-green/40">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Dog">Dog</SelectItem>
                        <SelectItem value="Cat">Cat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-dark-olive">Gender</Label>
                    <Select>
                      <SelectTrigger className="border-muted-green/40">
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
                  <Label className="text-dark-olive">Breed</Label>
                  <Input
                    placeholder="e.g. Aspin, Puspin, Shih Tzu"
                    className="border-muted-green/40"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddPetOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-brand hover:bg-brand-light text-white"
                  >
                    Add Pet
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border border-border/60 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Pet
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Breed
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Gender
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Vaccine Status
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {householdPets.map((pet) => {
                const vacStatus = pet.vaccineExpiry
                  ? getVaccinationStatus(pet.vaccineExpiry)
                  : ("No Record" as VaccinationStatus);
                return (
                  <TableRow
                    key={pet.id}
                    className="hover:bg-brand-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            pet.species === "Dog"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-purple-50 text-purple-600"
                          }`}
                        >
                          {pet.species === "Dog" ? (
                            <Dog size={16} />
                          ) : (
                            <Cat size={16} />
                          )}
                        </div>
                        <p className="text-sm font-medium text-dark-olive">
                          {pet.name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-dark-olive">
                      {pet.breed || "—"}
                    </TableCell>
                    <TableCell className="text-sm text-dark-olive">
                      {pet.gender}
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
                    <TableCell>
                      <StatusBadge status={vacStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/vaccinations?pet=${pet.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-medical-blue"
                          >
                            <Syringe size={15} />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-brand"
                        >
                          <Edit size={15} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
