"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { PaginationControls } from "@/components/pagination-controls";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from "recharts";
import { format, subMonths } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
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
  Home,
  PawPrint,
  Dog,
  Cat,
  Syringe,
  AlertTriangle,
  Clock,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import {
  getVaccinationStatus,
  getDaysUntilExpiry,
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

export default function DashboardPage() {
  const [stats, setStats] = useState([
    {
      label: "Total Households",
      value: "0",
      change: "Loading...",
      icon: Home,
      color: "text-brand",
      bg: "bg-brand/10",
    },
    {
      label: "Total Pets",
      value: "0",
      change: "Loading...",
      icon: PawPrint,
      color: "text-medical-blue",
      bg: "bg-medical-blue/10",
    },
    {
      label: "Dogs Registered",
      value: "0",
      change: "0%",
      icon: Dog,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Cats Registered",
      value: "0",
      change: "0%",
      icon: Cat,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-500/10",
    },
  ]);

  const [vaccinationSummary, setVaccinationSummary] = useState([
    {
      label: "Fully Vaccinated",
      count: 0,
      icon: CheckCircle,
      color: "text-brand",
      bg: "bg-brand/10",
    },
    {
      label: "Upcoming Renewal",
      count: 0,
      icon: Clock,
      color: "text-medical-blue",
      bg: "bg-medical-blue/10",
    },
    {
      label: "Overdue",
      count: 0,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
  ]);

  const [recentVaccinations, setRecentVaccinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [petStatusSummary, setPetStatusSummary] = useState<any[]>([]);
  const [registrationTrends, setRegistrationTrends] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState({ pets: 0, vaccinations: 0 });

  useEffect(() => {
    async function fetchDashboardData() {
      const supabase = createClient();
      try {
        // 1. Fetch counts
        const { count: householdsCount } = await supabase
          .from("households")
          .select("*", { count: "exact", head: true });
        
        const { count: petsCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true });
        
        const { count: dogsCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("species", "Dog");
        
        const { count: catsCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("species", "Cat");

        const { count: activeCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("status", "Active");
          
        const { count: deceasedCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("status", "Deceased");
          
        const { count: relocatedCount } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("status", "Relocated");

        setPetStatusSummary([
          { name: "Active", count: activeCount || 0 },
          { name: "Deceased", count: deceasedCount || 0 },
          { name: "Relocated", count: relocatedCount || 0 },
        ]);

        const { count: pendingPets } = await supabase
          .from("pets")
          .select("*", { count: "exact", head: true })
          .eq("status", "Pending Approval");

        const { count: pendingVax } = await supabase
          .from("vaccination_records")
          .select("*", { count: "exact", head: true })
          .eq("status", "Pending Approval");

        setPendingApprovals({
          pets: pendingPets || 0,
          vaccinations: pendingVax || 0,
        });

        // 1.5 Fetch registration trends
        const { data: petDates } = await supabase
          .from("pets")
          .select("created_at");
        
        if (petDates) {
          const trendsData: { name: string; count: number }[] = [];
          for (let i = 5; i >= 0; i--) {
            const d = subMonths(new Date(), i);
            trendsData.push({ name: format(d, "MMM"), count: 0 });
          }

          petDates.forEach((pet) => {
            if (pet.created_at) {
              const d = new Date(pet.created_at);
              const monthName = format(d, "MMM");
              const target = trendsData.find((t) => t.name === monthName);
              if (target) {
                target.count++;
              }
            }
          });
          setRegistrationTrends(trendsData);
        }

        const totalPets = petsCount || 0;
        const dogsPerc = totalPets > 0 ? Math.round(((dogsCount || 0) / totalPets) * 100) : 0;
        const catsPerc = totalPets > 0 ? Math.round(((catsCount || 0) / totalPets) * 100) : 0;

        setStats([
          {
            label: "Total Households",
            value: (householdsCount || 0).toString(),
            change: "Updated",
            icon: Home,
            color: "text-brand",
            bg: "bg-brand/10",
          },
          {
            label: "Total Pets",
            value: totalPets.toString(),
            change: "Updated",
            icon: PawPrint,
            color: "text-medical-blue",
            bg: "bg-medical-blue/10",
          },
          {
            label: "Dogs Registered",
            value: (dogsCount || 0).toString(),
            change: `${dogsPerc}%`,
            icon: Dog,
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-500/10",
          },
          {
            label: "Cats Registered",
            value: (catsCount || 0).toString(),
            change: `${catsPerc}%`,
            icon: Cat,
            color: "text-purple-600 dark:text-purple-400",
            bg: "bg-purple-500/10",
          },
        ]);

        // 2. Fetch vaccination summary for active pets
        const { data: activePets } = await supabase
          .from("pets")
          .select(`
            id,
            vaccination_records (
              vaccine_type,
              expiration_date
            )
          `)
          .eq("status", "Active");

        let fullyVaccinated = 0;
        let upcomingRenewal = 0;
        let overdue = 0;

        if (activePets) {
          activePets.forEach((pet: any) => {
            if (!pet.vaccination_records || pet.vaccination_records.length === 0) {
              return;
            }
            // Group by vaccine_type to get the latest record for each type
            const latestByType: Record<string, any> = {};
            pet.vaccination_records.forEach((vax: any) => {
              if (!latestByType[vax.vaccine_type] || new Date(vax.expiration_date) > new Date(latestByType[vax.vaccine_type].expiration_date)) {
                latestByType[vax.vaccine_type] = vax;
              }
            });

            // Tally the status of each unique latest vaccine
            Object.values(latestByType).forEach((latestVax: any) => {
              const status = getVaccinationStatus(latestVax.expiration_date);
              if (status === "Valid") fullyVaccinated++;
              else if (status === "Upcoming Renewal") upcomingRenewal++;
              else if (status === "Overdue") overdue++;
            });
          });
        }

        setVaccinationSummary([
          {
            label: "Fully Vaccinated",
            count: fullyVaccinated,
            icon: CheckCircle,
            color: "text-brand",
            bg: "bg-brand/10",
          },
          {
            label: "Upcoming Renewal",
            count: upcomingRenewal,
            icon: Clock,
            color: "text-medical-blue",
            bg: "bg-medical-blue/10",
          },
          {
            label: "Overdue",
            count: overdue,
            icon: AlertTriangle,
            color: "text-destructive",
            bg: "bg-destructive/10",
          },
        ]);

        // 3. Fetch recent vaccinations
        const { data: recentVax } = await supabase
          .from("vaccination_records")
          .select(`
            id,
            vaccine_type,
            date_administered,
            expiration_date,
            status,
            scheduled_date,
            pets (
              name,
              species,
              households (
                head_of_family
              )
            )
          `)
          .order("date_administered", { ascending: false });

        const formattedRecent = recentVax?.map((record: any) => ({
          petName: record.pets?.name || "Unknown",
          species: record.pets?.species || "Unknown",
          owner: record.pets?.households?.head_of_family || "Barangay",
          vaccine: record.vaccine_type,
          dateAdministered: record.date_administered,
          expirationDate: record.expiration_date,
          status: record.status,
          scheduledDate: record.scheduled_date,
        })) || [];

        setRecentVaccinations(formattedRecent);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <>
      <Header
        title="Dashboard"
        description="Overview of household pet registrations and vaccination status"
      />
      <div className="flex-1 p-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-white/50">
            <Loader2 size={32} className="animate-spin text-brand mb-4" />
            <p>Syncing dashboard data...</p>
          </div>
        ) : (
          <>
            {/* Stat Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card
                    key={stat.label}
                    className="bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 backdrop-blur-sm"
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground font-medium">
                            {stat.label}
                          </p>
                          <p className="text-3xl font-bold text-white">
                            {stat.value}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <TrendingUp size={12} className="text-brand" />
                            {stat.change}
                          </p>
                        </div>
                        <div
                          className={`${stat.bg} w-11 h-11 rounded-xl flex items-center justify-center`}
                        >
                          <Icon size={20} className={stat.color} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Vaccination Status + Recent Records */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Left Column: Stats */}
              <div className="space-y-6">
                {/* Pending Approvals */}
                <div className="space-y-4">
                   <h2 className="text-base font-semibold text-white/90 flex items-center gap-2">
                     <AlertTriangle size={18} className="text-amber-500" />
                     Pending Approvals
                   </h2>
                   <Card className="bg-amber-500/10 border-amber-500/20 backdrop-blur-sm">
                      <CardContent className="p-4 flex items-center justify-around">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-amber-500">{pendingApprovals.pets}</p>
                          <p className="text-[11px] text-white/60 uppercase tracking-wider font-medium mt-1">Pet Registry</p>
                        </div>
                        <div className="w-px h-12 bg-white/10" />
                        <div className="text-center">
                          <p className="text-3xl font-bold text-amber-500">{pendingApprovals.vaccinations}</p>
                          <p className="text-[11px] text-white/60 uppercase tracking-wider font-medium mt-1">Vaccination Log</p>
                        </div>
                      </CardContent>
                   </Card>
                </div>

                {/* Vaccination Status Cards */}
                <h2 className="text-base font-semibold text-white/90 flex items-center gap-2">
                  <Syringe size={18} className="text-brand" />
                  Vaccination Status
                </h2>
                <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm flex-1">
                  <CardContent className="p-4 w-full h-[320px] flex flex-col">
                    {vaccinationSummary.every((item) => item.count === 0) ? (
                      <div className="flex-1 flex items-center justify-center text-white/50 text-sm">
                        No vaccination data available
                      </div>
                    ) : (
                      <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={vaccinationSummary}
                            dataKey="count"
                            nameKey="label"
                            cx="65%"
                            cy="50%"
                            innerRadius={75}
                            outerRadius={105}
                            paddingAngle={5}
                            stroke="none"
                          >
                            {vaccinationSummary.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={
                                  entry.label === "Fully Vaccinated"
                                    ? "#10b981"
                                    : entry.label === "Upcoming Renewal"
                                    ? "#0ea5e9"
                                    : "#ef4444"
                                }
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#05160a",
                              borderColor: "rgba(255,255,255,0.1)",
                              borderRadius: "8px",
                              color: "#fff",
                            }}
                            itemStyle={{ color: "#fff", fontWeight: 500 }}
                          />
                          <Legend
                            layout="vertical"
                            verticalAlign="middle"
                            align="left"
                            content={({ payload }) => (
                              <div className="flex flex-col gap-6 pl-4">
                                {payload?.map((entry: any, index: number) => {
                                  const item = vaccinationSummary.find((i) => i.label === entry.value);
                                  return (
                                    <div key={`item-${index}`} className="flex items-start gap-4">
                                      <div
                                        className="w-3.5 h-3.5 rounded-full shrink-0 mt-1"
                                        style={{ backgroundColor: entry.color, boxShadow: `0 0 10px ${entry.color}40` }}
                                      />
                                      <div className="flex flex-col">
                                        <span className="text-white/60 text-[13px] font-medium tracking-wide uppercase">
                                          {entry.value}
                                        </span>
                                        <span className="text-white text-2xl font-bold leading-tight mt-0.5">
                                          {item?.count || 0}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          />
                        </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <h2 className="text-base font-semibold text-white/90 flex items-center gap-2 mt-2">
                  <PawPrint size={18} className="text-brand" />
                  Pet Statuses
                </h2>
                <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm flex-1">
                  <CardContent className="p-4 w-full h-[220px] flex flex-col">
                    {petStatusSummary.every((item) => item.count === 0) ? (
                      <div className="flex-1 flex items-center justify-center text-white/50 text-sm">
                        No pet status data available
                      </div>
                    ) : (
                      <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={petStatusSummary}
                          layout="vertical"
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                          <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} hide />
                          <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.6)" fontSize={12} tickLine={false} axisLine={false} width={80} />
                          <Tooltip
                            cursor={{ fill: "rgba(255,255,255,0.02)" }}
                            contentStyle={{
                              backgroundColor: "#05160a",
                              borderColor: "rgba(255,255,255,0.1)",
                              borderRadius: "8px",
                              color: "#fff",
                            }}
                            itemStyle={{ color: "#fff", fontWeight: 500 }}
                          />
                          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24}>
                            {petStatusSummary.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={
                                  entry.name === "Active" ? "#10b981" : 
                                  entry.name === "Deceased" ? "#6b7280" : 
                                  "#f59e0b"
                                } 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <h2 className="text-base font-semibold text-white/90 flex items-center gap-2 mt-2">
                  <TrendingUp size={18} className="text-medical-blue" />
                  Registration Trends
                </h2>
                <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm flex-1">
                  <CardContent className="p-4 w-full h-[220px] flex flex-col">
                    <div className="flex-1 w-full min-h-0">
                      <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={registrationTrends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#05160a",
                            borderColor: "rgba(255,255,255,0.1)",
                            borderRadius: "8px",
                            color: "#fff",
                          }}
                          itemStyle={{ color: "#fff", fontWeight: 500 }}
                        />
                        <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                      </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Vaccination Records Table */}
              <div className="xl:col-span-2">
                <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-medical-blue" />
                  Recent Vaccination Records
                </h2>
                <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-white/10 hover:bg-transparent">
                          <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
                            Pet
                          </TableHead>
                          <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                            Owner
                          </TableHead>
                          <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                            Vaccine
                          </TableHead>
                          <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                            Expiry
                          </TableHead>
                          <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentVaccinations.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-white/50">
                              No recent vaccination records found.
                            </TableCell>
                          </TableRow>
                        ) : (
                          recentVaccinations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((record: any, i: number) => {
                            const status = (record.status === "Scheduled" || record.status === "Pending Approval") ? record.status : getVaccinationStatus(record.expirationDate);
                            const daysLeft = getDaysUntilExpiry(record.expirationDate);
                            return (
                              <TableRow
                                key={i}
                                className="border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <TableCell className="pl-6">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                                        record.species === "Dog"
                                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                          : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                                      }`}
                                    >
                                      {record.species === "Dog" ? (
                                        <Dog size={14} />
                                      ) : (
                                        <Cat size={14} />
                                      )}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-white/90">
                                        {record.petName}
                                      </p>
                                      <p className="text-[11px] text-white/50">
                                        {record.species}
                                      </p>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell className="text-sm text-white/80">
                                  {record.owner}
                                </TableCell>
                                <TableCell className="text-sm text-white/80">
                                  {record.vaccine}
                                </TableCell>
                                <TableCell>
                                  <div>
                                    {status === "Scheduled" || status === "Pending Approval" ? (
                                      <p className="text-sm text-white/80">
                                        {status === "Scheduled" && record.scheduledDate ? `Scheduled: ${formatDate(record.scheduledDate)}` : "Pending Approval"}
                                      </p>
                                    ) : (
                                      <>
                                        <p className="text-sm text-white/80">
                                          {formatDate(record.expirationDate)}
                                        </p>
                                        <p
                                          className={`text-[11px] ${
                                            daysLeft < 0
                                              ? "text-destructive"
                                              : daysLeft <= 30
                                              ? "text-medical-blue"
                                              : "text-muted-foreground"
                                          }`}
                                        >
                                          {daysLeft < 0
                                            ? `${Math.abs(daysLeft)} days overdue`
                                            : `${daysLeft} days left`}
                                        </p>
                                      </>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={status} />
                                </TableCell>
                              </TableRow>
                            );
                          })
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Pagination Controls */}
                {recentVaccinations.length > 0 && (
                  <div className="mt-8 border-t border-white/10 pt-6 flex justify-center">
                    <div className="max-w-2xl w-full">
                      <PaginationControls
                        currentPage={currentPage}
                        totalPages={Math.ceil(recentVaccinations.length / itemsPerPage)}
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
            </div>
          </>
        )}
      </div>
    </>
  );
}
