"use client";

import { Header } from "@/components/header";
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
} from "lucide-react";
import {
  getVaccinationStatus,
  getDaysUntilExpiry,
  formatDate,
  getStatusColor,
} from "@/lib/vaccination-utils";
import type { VaccinationStatus } from "@/types/database";

// Demo data for the dashboard
const stats = [
  {
    label: "Total Households",
    value: "128",
    change: "+5 this month",
    icon: Home,
    color: "text-brand",
    bg: "bg-brand/10",
  },
  {
    label: "Total Pets",
    value: "347",
    change: "+12 this month",
    icon: PawPrint,
    color: "text-medical-blue",
    bg: "bg-medical-blue/10",
  },
  {
    label: "Dogs Registered",
    value: "231",
    change: "66.6%",
    icon: Dog,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    label: "Cats Registered",
    value: "116",
    change: "33.4%",
    icon: Cat,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-500/10",
  },
];

const vaccinationSummary = [
  {
    label: "Fully Vaccinated",
    count: 289,
    icon: CheckCircle,
    color: "text-brand",
    bg: "bg-brand/10",
  },
  {
    label: "Upcoming Renewal",
    count: 34,
    icon: Clock,
    color: "text-medical-blue",
    bg: "bg-medical-blue/10",
  },
  {
    label: "Overdue",
    count: 24,
    icon: AlertTriangle,
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
];

// Recent vaccinations — demo data
const recentVaccinations = [
  {
    petName: "Bantay",
    species: "Dog",
    owner: "Garcia Family",
    vaccine: "Anti-Rabies",
    dateAdministered: "2026-05-15",
    expirationDate: "2027-05-15",
  },
  {
    petName: "Mingming",
    species: "Cat",
    owner: "Santos Family",
    vaccine: "Anti-Rabies",
    dateAdministered: "2026-04-01",
    expirationDate: "2026-06-20",
  },
  {
    petName: "Brownie",
    species: "Dog",
    owner: "Reyes Household",
    vaccine: "Anti-Rabies",
    dateAdministered: "2025-12-10",
    expirationDate: "2026-06-10",
  },
  {
    petName: "Muning",
    species: "Cat",
    owner: "Cruz Family",
    vaccine: "Anti-Rabies",
    dateAdministered: "2025-10-05",
    expirationDate: "2026-04-05",
  },
  {
    petName: "Tagpi",
    species: "Dog",
    owner: "Mendoza Household",
    vaccine: "Anti-Rabies",
    dateAdministered: "2026-03-20",
    expirationDate: "2026-09-20",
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

export default function DashboardPage() {
  return (
    <>
      <Header
        title="Dashboard"
        description="Overview of household pet registrations and vaccination status"
      />
      <div className="flex-1 p-6 space-y-6">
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
          {/* Vaccination Status Cards */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-white/90 flex items-center gap-2">
              <Syringe size={18} className="text-brand" />
              Vaccination Status
            </h2>
            {vaccinationSummary.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.label}
                  className="bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 backdrop-blur-sm cursor-pointer group"
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`${item.bg} w-10 h-10 rounded-lg flex items-center justify-center`}
                      >
                        <Icon size={18} className={item.color} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white/90">
                          {item.label}
                        </p>
                        <p className="text-2xl font-bold text-white">
                          {item.count}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={18}
                      className="text-muted-foreground group-hover:text-brand transition-colors"
                    />
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Recent Vaccination Records Table */}
          <div className="xl:col-span-2">
            <h2 className="text-base font-semibold text-white/90 mb-4 flex items-center gap-2">
              <Clock size={18} className="text-medical-blue" />
              Recent Vaccination Records
            </h2>
            <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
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
                  {recentVaccinations.map((record, i) => {
                    const status = getVaccinationStatus(record.expirationDate);
                    const daysLeft = getDaysUntilExpiry(record.expirationDate);
                    return (
                      <TableRow
                        key={i}
                        className="border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <TableCell>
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
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={status} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
