"use client";

import { useState, useEffect } from "react";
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
import { Search, Syringe, Plus, Clock, FileText, Loader2 } from "lucide-react";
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

  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const supabase = createClient();
      
      // Fetch user role
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: roleData } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if (roleData) setUserRole(roleData.role);
      }

      // Fetch vaccinations joined with pets and households
      const { data: vacData, error } = await supabase
        .from('vaccination_records')
        .select(`
          id,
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
  }, []);

  const filtered = vaccinations.filter((v) => {
    const matchesSearch =
      v.petName.toLowerCase().includes(search.toLowerCase()) ||
      v.householdName.toLowerCase().includes(search.toLowerCase());
    
    if (statusFilter === "All") return matchesSearch;
    
    const computedStatus = getVaccinationStatus(v.expiration_date);
    return matchesSearch && computedStatus === statusFilter;
  });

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
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Valid">Valid</SelectItem>
                <SelectItem value="Upcoming Renewal">Upcoming Renewal</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {userRole !== "Member" && (
            <Button className="bg-medical-blue hover:bg-medical-blue-light text-white shadow-md shadow-medical-blue/20">
              <Plus size={16} className="mr-2" />
              Log Vaccination
            </Button>
          )}
        </div>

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
                  <TableCell colSpan={5} className="h-32 text-center text-white/50">
                    No vaccination records found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((record) => {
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
                      <Button variant="ghost" size="icon" className="text-white/50 hover:text-brand hover:bg-brand/10">
                        <FileText size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              }))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
