"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Search, Loader2, Shield, User, CheckCircle2, Activity } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });
        
        if (error) throw error;
        setUsers(data || []);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.profile_id?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <>
      <Header
        title="System Users"
        description="Manage and view all registered personnel in the PAWSPORT system"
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
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <Select value={roleFilter} onValueChange={(val) => setRoleFilter(val || "")}>
              <SelectTrigger className="w-full sm:w-48 h-10 bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Filter by Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Roles</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Encoder">Encoder</SelectItem>
                <SelectItem value="Member">Member</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-sm text-white/50">
          Showing <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          user{filtered.length !== 1 ? "s" : ""}
        </p>

        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  System ID
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Full Name
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Role
                </TableHead>
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10">
                    <Loader2 size={24} className="animate-spin text-brand mx-auto mb-2" />
                    <p className="text-white/50">Loading users...</p>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-white/50">
                    No users found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((user) => (
                  <TableRow
                    key={user.id}
                    className="border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <span className="font-mono text-sm text-white/70 bg-white/5 px-2 py-1 rounded">
                        {user.profile_id}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                          <User size={14} className="text-white/50" />
                        </div>
                        <p className="text-sm font-medium text-white/90">
                          {user.full_name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          user.role === "Admin"
                            ? "border-brand/30 text-brand bg-brand/5"
                            : "border-medical-blue/30 text-medical-blue bg-medical-blue/5"
                        }`}
                      >
                        <Shield size={12} className="mr-1" />
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          user.account_status === "Active"
                            ? "border-green-500/30 text-green-400 bg-green-500/5"
                            : user.account_status === "Suspended"
                            ? "border-red-500/30 text-red-400 bg-red-500/5"
                            : "border-amber-500/30 text-amber-400 bg-amber-500/5"
                        }`}
                      >
                        {user.account_status === "Active" ? (
                          <CheckCircle2 size={12} className="mr-1" />
                        ) : (
                          <Activity size={12} className="mr-1" />
                        )}
                        {user.account_status || "Pending"}
                      </Badge>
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
