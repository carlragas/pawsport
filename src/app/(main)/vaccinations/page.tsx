"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { PaginationControls } from "@/components/pagination-controls";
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
import { Search, Syringe, Plus, Clock, FileText, Loader2, Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  getVaccinationStatus,
  getDaysUntilExpiry,
  formatDate,
  getStatusColor,
} from "@/lib/vaccination-utils";
import { createClient } from "@/utils/supabase/client";

// Replaced demo data with real Supabase data fetching

export default function VaccinationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [userRole, setUserRole] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortBy, setSortBy] = useState("date_administered_desc");

  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pets, setPets] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [logForm, setLogForm] = useState({
    pet_id: "",
    vaccine_type: "Anti-Rabies",
    date_administered: "",
    expiration_date: "",
    administered_by: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const supabase = createClient();
      
      // Fetch user role & profile
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: roleData } = await supabase.from("profiles").select("*").eq("id", user.id).single();
        if (roleData) {
          setUserRole(roleData.role);
          setProfile(roleData);
        }
      }

      // Fetch pets for dropdown
      const { data: petsData } = await supabase.from('pets').select('id, name').order('name');
      if (petsData) setPets(petsData);

      // Fetch vaccinations joined with pets and households
      const { data: vacData, error } = await supabase
        .from('vaccination_records')
        .select(`
          id,
          pet_id,
          vaccine_type,
          date_administered,
          expiration_date,
          administered_by,
          pets (
            name,
            households (
              head_of_family
            )
          )
        `)
        .order('date_administered', { ascending: false });

      if (vacData && !error) {
        const formatted = vacData.map((record: any) => ({
          id: record.id,
          pet_id: record.pet_id,
          petName: record.pets?.name || "Unknown Pet",
          householdName: record.pets?.households?.head_of_family || "Unknown Household",
          vaccine_type: record.vaccine_type,
          date_administered: record.date_administered,
          expiration_date: record.expiration_date,
          administered_by: record.administered_by || "Unknown"
        }));
        setVaccinations(formatted);
      } else {
        console.error("Error fetching vaccinations:", error);
      }
      
      setLoading(false);
    };

    fetchData();
  }, [refreshTrigger]);

  const handleLogVaccination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logForm.pet_id || !logForm.date_administered || !logForm.expiration_date) {
      alert("Please fill in all required fields");
      return;
    }
    
    setIsSubmitting(true);
    const supabase = createClient();
    try {
      const administered_by = logForm.administered_by.trim() || profile?.full_name || profile?.profile_id || "Staff";
      let error;
      
      if (editingId) {
        const { error: updateError } = await supabase.from("vaccination_records").update({
          pet_id: logForm.pet_id,
          vaccine_type: logForm.vaccine_type,
          date_administered: logForm.date_administered,
          expiration_date: logForm.expiration_date,
          administered_by,
        }).eq("id", editingId);
        error = updateError;
      } else {
        const { error: insertError } = await supabase.from("vaccination_records").insert({
          pet_id: logForm.pet_id,
          vaccine_type: logForm.vaccine_type,
          date_administered: logForm.date_administered,
          expiration_date: logForm.expiration_date,
          administered_by,
        });
        error = insertError;
      }
      
      if (error) throw error;
      
      setIsLogOpen(false);
      setLogForm({
        pet_id: "",
        vaccine_type: "Anti-Rabies",
        date_administered: "",
        expiration_date: "",
        administered_by: "",
      });
      setEditingId(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      console.error(err);
      alert("Failed to save vaccination");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (record: any) => {
    setEditingId(record.id);
    setLogForm({
      pet_id: record.pet_id || "",
      vaccine_type: record.vaccine_type,
      date_administered: record.date_administered,
      expiration_date: record.expiration_date,
      administered_by: record.administered_by !== "Unknown" ? record.administered_by : "",
    });
    setIsLogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vaccination record?")) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.from("vaccination_records").delete().eq("id", id);
      if (error) throw error;
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      console.error(err);
      alert("Failed to delete record");
    }
  };

  const filtered = vaccinations.filter((v) => {
    const matchesSearch =
      v.petName.toLowerCase().includes(search.toLowerCase()) ||
      v.householdName.toLowerCase().includes(search.toLowerCase());
    
    if (statusFilter === "All") return matchesSearch;
    
    const computedStatus = getVaccinationStatus(v.expiration_date);
    return matchesSearch && computedStatus === statusFilter;
  }).sort((a, b) => {
    switch (sortBy) {
      case "pet_name_asc": return a.petName.localeCompare(b.petName);
      case "pet_name_desc": return b.petName.localeCompare(a.petName);
      case "date_administered_asc": return new Date(a.date_administered || 0).getTime() - new Date(b.date_administered || 0).getTime();
      case "date_administered_desc": default: return new Date(b.date_administered || 0).getTime() - new Date(a.date_administered || 0).getTime();
    }
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sortBy]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedVaccinations = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <>
      <Header
        title="Vaccination Records"
        description="Monitor anti-rabies vaccination timelines and renewals"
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
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-48 h-10 bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Filter by Status">
                  {statusFilter === "All" ? "All Statuses" : statusFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Valid">Valid</SelectItem>
                <SelectItem value="Upcoming Renewal">Upcoming Renewal</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(val) => setSortBy(val || "date_desc")}>
              <SelectTrigger className="w-full sm:w-56 h-10 bg-white/5 border-white/10 text-white">
                <div className="flex-1 text-left truncate">
                  {sortBy === "date_administered_desc" && "Sort by: Newest Vaccine"}
                  {sortBy === "date_administered_asc" && "Sort by: Oldest Vaccine"}
                  {sortBy === "pet_name_asc" && "Sort by: Pet Name A-Z"}
                  {sortBy === "pet_name_desc" && "Sort by: Pet Name Z-A"}
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date_administered_desc">Sort by: Newest Vaccine</SelectItem>
                <SelectItem value="date_administered_asc">Sort by: Oldest Vaccine</SelectItem>
                <SelectItem value="pet_name_asc">Sort by: Pet Name A-Z</SelectItem>
                <SelectItem value="pet_name_desc">Sort by: Pet Name Z-A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {userRole !== "Member" && (
            <Dialog open={isLogOpen} onOpenChange={(open) => {
              setIsLogOpen(open);
              if (!open) setEditingId(null);
            }}>
              <Button 
                className="bg-medical-blue hover:bg-medical-blue-light text-white shadow-md shadow-medical-blue/20"
                onClick={() => {
                  setEditingId(null);
                  setLogForm({
                    pet_id: "",
                    vaccine_type: "Anti-Rabies",
                    date_administered: "",
                    expiration_date: "",
                    administered_by: "",
                  });
                  setIsLogOpen(true);
                }}
              >
                <Plus size={16} className="mr-2" />
                Log Vaccination
              </Button>
              <DialogContent className="bg-[#0a1f10] border-white/10 text-white sm:max-w-md p-6">
                <DialogHeader className="mb-2">
                  <DialogTitle className="text-xl font-bold flex items-center gap-2">
                    <Syringe className="text-medical-blue" size={20} />
                    {editingId ? "Edit Vaccination" : "Log Vaccination"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleLogVaccination} className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Select Pet</Label>
                    <Select value={logForm.pet_id} onValueChange={(v) => setLogForm({ ...logForm, pet_id: v || "" })}>
                      <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-12 focus:ring-medical-blue focus:border-medical-blue transition-all">
                        <SelectValue placeholder="Choose a pet">
                          {logForm.pet_id ? pets.find(p => p.id === logForm.pet_id)?.name : "Choose a pet"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {pets.map((pet) => (
                          <SelectItem key={pet.id} value={pet.id}>{pet.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Vaccine Type</Label>
                    <Input 
                      value={logForm.vaccine_type}
                      onChange={(e) => setLogForm({ ...logForm, vaccine_type: e.target.value })}
                      className="w-full bg-white/5 border-white/10 text-white h-12 focus-visible:ring-medical-blue focus-visible:border-medical-blue transition-all"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Administered By (Doctor/Vet)</Label>
                    <Input 
                      value={logForm.administered_by}
                      onChange={(e) => setLogForm({ ...logForm, administered_by: e.target.value })}
                      placeholder="e.g. Dr. Juan Reyes"
                      className="w-full bg-white/5 border-white/10 text-white h-12 focus-visible:ring-medical-blue focus-visible:border-medical-blue transition-all"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white/80 font-medium">Date Administered</Label>
                      <Input 
                        type="date"
                        required
                        value={logForm.date_administered}
                        onChange={(e) => setLogForm({ ...logForm, date_administered: e.target.value })}
                        className="w-full bg-white/5 border-white/10 text-white [color-scheme:dark] h-12 focus-visible:ring-medical-blue focus-visible:border-medical-blue transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80 font-medium">Expiration Date</Label>
                      <Input 
                        type="date"
                        required
                        value={logForm.expiration_date}
                        onChange={(e) => setLogForm({ ...logForm, expiration_date: e.target.value })}
                        className="w-full bg-white/5 border-white/10 text-white [color-scheme:dark] h-12 focus-visible:ring-medical-blue focus-visible:border-medical-blue transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsLogOpen(false)}
                      className="bg-white/5 border-white/10 text-white hover:bg-white/10 h-12 px-6"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting || !logForm.pet_id} className="bg-medical-blue hover:bg-medical-blue-light text-white h-12 px-6 font-semibold shadow-lg shadow-medical-blue/20 transition-all">
                      {isSubmitting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                      Save Vaccination Record
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <p className="text-sm text-white/50">
          Showing <span className="font-semibold text-white/90">
            {filtered.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </span> - <span className="font-semibold text-white/90">
            {Math.min(currentPage * itemsPerPage, filtered.length)}
          </span> of <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          record{filtered.length !== 1 ? "s" : ""}
        </p>

        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
                  Pet & Owner
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Vaccine Details
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Administered
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Status & Expiry
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-white/50">
                      <Loader2 size={24} className="animate-spin text-brand" />
                      <p>Loading records...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-white/50">
                    No vaccination records found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedVaccinations.map((record) => {
                const status = getVaccinationStatus(record.expiration_date);
                const daysLeft = getDaysUntilExpiry(record.expiration_date);
                const colors = getStatusColor(status);

                return (
                  <TableRow key={record.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="pl-6">
                      <p className="text-sm font-medium text-white/90">{record.petName}</p>
                      <p className="text-[11px] text-white/50">{record.householdName}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-white/80 flex items-center gap-1.5">
                        <Syringe size={13} className="text-white/40" />
                        {record.vaccine_type}
                      </p>
                      <p className="text-[11px] text-white/50 mt-0.5">
                        By {record.administered_by}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-white/80">{formatDate(record.date_administered)}</p>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5">
                        <Badge
                          variant="outline"
                          className={`${colors.bg} ${colors.text} ${colors.border} font-medium text-xs`}
                        >
                          {status}
                        </Badge>
                        <p className="text-xs text-white/80 font-medium">
                          {formatDate(record.expiration_date)}
                        </p>
                        <p className={`text-[11px] flex items-center gap-1 font-medium ${
                          status === "Overdue" ? "text-destructive" :
                          status === "Upcoming Renewal" ? "text-medical-blue" :
                          "text-white/50"
                        }`}>
                          <Clock size={11} />
                          {daysLeft < 0
                            ? `Expired ${Math.abs(daysLeft)} days ago`
                            : `Expires in ${daysLeft} days`}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-1">
                        {userRole !== "Member" && (
                          <>
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(record)} className="text-white/50 hover:text-brand hover:bg-brand/10">
                              <Edit size={16} />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(record.id)} className="text-white/50 hover:text-destructive hover:bg-destructive/10">
                              <Trash2 size={16} />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              }))}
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
