"use client";

import { useState } from "react";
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
  Plus,
  Search,
  MapPin,
  Phone,
  PawPrint,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";
import type { Household } from "@/types/database";

// Demo data
const demoHouseholds: (Household & { petCount: number })[] = [
  {
    id: "1",
    head_of_family: "Juan Garcia",
    address_purok: "Purok 1 - Sampaguita",
    contact_number: "09171234567",
    registered_by: "CPE-F001",
    created_at: "2026-05-01T08:00:00Z",
    petCount: 3,
  },
  {
    id: "2",
    head_of_family: "Maria Santos",
    address_purok: "Purok 2 - Rosal",
    contact_number: "09181234567",
    registered_by: "CPE-F002",
    created_at: "2026-05-05T10:00:00Z",
    petCount: 2,
  },
  {
    id: "3",
    head_of_family: "Pedro Reyes",
    address_purok: "Purok 3 - Dahlia",
    contact_number: "09191234567",
    registered_by: "CPE-A001",
    created_at: "2026-05-10T14:00:00Z",
    petCount: 4,
  },
  {
    id: "4",
    head_of_family: "Ana Cruz",
    address_purok: "Purok 1 - Sampaguita",
    contact_number: "09201234567",
    registered_by: "CPE-F001",
    created_at: "2026-05-15T09:00:00Z",
    petCount: 1,
  },
  {
    id: "5",
    head_of_family: "Ricardo Mendoza",
    address_purok: "Purok 4 - Ilang-Ilang",
    contact_number: "09211234567",
    registered_by: "CPE-F003",
    created_at: "2026-05-20T11:00:00Z",
    petCount: 5,
  },
  {
    id: "6",
    head_of_family: "Elena Torres",
    address_purok: "Purok 2 - Rosal",
    contact_number: "09221234567",
    registered_by: "CPE-A001",
    created_at: "2026-06-01T07:30:00Z",
    petCount: 2,
  },
];

const purokOptions = [
  "All Puroks",
  "Purok 1 - Sampaguita",
  "Purok 2 - Rosal",
  "Purok 3 - Dahlia",
  "Purok 4 - Ilang-Ilang",
];

export default function HouseholdsPage() {
  const [search, setSearch] = useState("");
  const [purokFilter, setPurokFilter] = useState("All Puroks");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = demoHouseholds.filter((h) => {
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
                className="pl-9 h-10 bg-white border-muted-green/40"
              />
            </div>
            <Select value={purokFilter} onValueChange={(val) => setPurokFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-56 h-10 bg-white border-muted-green/40">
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
                <DialogTitle className="text-dark-olive">
                  Register New Household
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDialogOpen(false);
                }}
                className="space-y-4 mt-2"
              >
                <div className="space-y-2">
                  <Label className="text-dark-olive">Head of Family</Label>
                  <Input
                    placeholder="Full name"
                    className="border-muted-green/40"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-dark-olive">Purok / Zone</Label>
                  <Select>
                    <SelectTrigger className="border-muted-green/40">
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
                  <Label className="text-dark-olive">Contact Number</Label>
                  <Input
                    placeholder="09XX-XXX-XXXX"
                    className="border-muted-green/40"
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
                  >
                    Register
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Count */}
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-dark-olive">
            {filtered.length}
          </span>{" "}
          household{filtered.length !== 1 ? "s" : ""}
        </p>

        {/* Table */}
        <Card className="border border-border/60 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Head of Family
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Purok / Zone
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Contact
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Pets
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider">
                  Registered By
                </TableHead>
                <TableHead className="text-dark-olive font-semibold text-xs uppercase tracking-wider text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((h) => (
                <TableRow
                  key={h.id}
                  className="hover:bg-brand-50/30 transition-colors"
                >
                  <TableCell>
                    <p className="text-sm font-medium text-dark-olive">
                      {h.head_of_family}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-dark-olive">
                      <MapPin size={13} className="text-muted-foreground" />
                      {h.address_purok}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-dark-olive">
                      <Phone size={13} className="text-muted-foreground" />
                      {h.contact_number || "—"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="bg-brand-50 text-brand border-brand/20 font-medium"
                    >
                      <PawPrint size={12} className="mr-1" />
                      {h.petCount}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        h.registered_by?.startsWith("CPE-A")
                          ? "border-brand text-brand"
                          : "border-medical-blue text-medical-blue"
                      }`}
                    >
                      {h.registered_by}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/households/${h.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-brand"
                        >
                          <Eye size={15} />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-medical-blue"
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
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
