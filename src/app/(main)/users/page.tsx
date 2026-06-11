"use client";

import React, { useEffect, useState, Fragment } from "react";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Loader2,
  Shield,
  User,
  CheckCircle2,
  Activity,
  MoreHorizontal,
  Trash2,
  ShieldCheck,
  UserCog,
  Ban,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  // Role / Status update
  const [updating, setUpdating] = useState<string | null>(null);

  const supabase = createClient();

  const fetchUsers = async () => {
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
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setUpdating(userId);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId)
        .select()
        .single();

      if (error) throw error;
      
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, ...data } : u))
      );
      toast.success("User role updated successfully");
    } catch (err: any) {
      console.error("Error updating role:", err);
      toast.error("Failed to update user role: " + (err.message || "Unknown error"));
    } finally {
      setUpdating(null);
    }
  };

  const handleUpdateStatus = async (userId: string, newStatus: string) => {
    setUpdating(userId);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ account_status: newStatus })
        .eq("id", userId);

      if (error) throw error;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, account_status: newStatus } : u
        )
      );
      toast.success(`User status updated to ${newStatus}`);
    } catch (err: any) {
      console.error("Error updating status:", err);
      toast.error("Failed to update status: " + (err.message || "Unknown error"));
    } finally {
      setUpdating(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      // Delete profile row (cascade will handle household)
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", deleteTarget.id);

      if (error) throw error;
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success("User deleted successfully");
    } catch (err: any) {
      console.error("Error deleting user:", err);
      toast.error("Failed to delete user: " + (err.message || "Unknown error"));
    } finally {
      setDeleting(false);
    }
  };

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
            <Select
              value={roleFilter}
              onValueChange={(val) => setRoleFilter(val || "")}
            >
              <SelectTrigger className="w-full sm:w-48 h-10 bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Filter by Role">
                  {roleFilter === "All" ? "All Roles" : roleFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">
                  <div className="flex items-center gap-2">
                    All Roles
                    <span className="text-[10px] font-medium bg-white/10 text-white/70 px-1.5 py-0.5 rounded leading-none">
                      {users.length}
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value="Admin">
                  <div className="flex items-center gap-2">
                    Admin
                    <span className="text-[10px] font-medium bg-white/10 text-white/70 px-1.5 py-0.5 rounded leading-none">
                      {users.filter(u => u.role === "Admin").length}
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value="Encoder">
                  <div className="flex items-center gap-2">
                    Encoder
                    <span className="text-[10px] font-medium bg-white/10 text-white/70 px-1.5 py-0.5 rounded leading-none">
                      {users.filter(u => u.role === "Encoder").length}
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value="Member">
                  <div className="flex items-center gap-2">
                    Member
                    <span className="text-[10px] font-medium bg-white/10 text-white/70 px-1.5 py-0.5 rounded leading-none">
                      {users.filter(u => u.role === "Member").length}
                    </span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-sm text-white/50">
          Showing{" "}
          <span className="font-semibold text-white/90">{filtered.length}</span>{" "}
          user{filtered.length !== 1 ? "s" : ""}
        </p>

        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider pl-6">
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
                <TableHead className="text-white/70 font-semibold text-xs uppercase tracking-wider text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10">
                    <Loader2
                      size={24}
                      className="animate-spin text-brand mx-auto mb-2"
                    />
                    <p className="text-white/50">Loading users...</p>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-10 text-white/50"
                  >
                    No users found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                [
                  { title: "Administrators", users: filtered.filter(u => u.role === "Admin") },
                  { title: "Encoders", users: filtered.filter(u => u.role === "Encoder") },
                  { title: "Members", users: filtered.filter(u => u.role === "Member") },
                ].map(group => group.users.length > 0 && (
                  <Fragment key={group.title}>
                    <TableRow className="bg-black/20 hover:bg-black/20 border-white/10">
                      <TableCell colSpan={5} className="font-semibold text-white/60 py-3 uppercase text-xs tracking-wider pl-6">
                        <div className="flex items-center gap-2">
                          {group.title} 
                          <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-white/80 text-[10px] font-bold">
                            {group.users.length}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {group.users.map((user) => (
                  <TableRow
                    key={user.id}
                    className="border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <TableCell className="pl-6">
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
                            : user.role === "Encoder"
                            ? "border-amber-500/30 text-amber-400 bg-amber-500/5"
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
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-white/50 hover:text-white hover:bg-white/10"
                              disabled={updating === user.id}
                            />
                          }
                        >
                          {updating === user.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <MoreHorizontal size={16} />
                          )}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-48 bg-[#0f2a16] border-white/10"
                        >
                          <DropdownMenuGroup>
                            <DropdownMenuLabel className="text-white/50 text-xs">
                              Change Role
                            </DropdownMenuLabel>
                            {["Admin", "Encoder", "Member"]
                              .filter((r) => r !== user.role)
                              .map((role) => (
                                <DropdownMenuItem
                                  key={role}
                                  onClick={() => handleUpdateRole(user.id, role)}
                                  className="text-white/80 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
                                >
                                  <UserCog size={14} className="mr-2" />
                                  Set as {role}
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuGroup>

                          <DropdownMenuSeparator className="bg-white/10" />
                          <DropdownMenuGroup>
                            <DropdownMenuLabel className="text-white/50 text-xs">
                              Change Status
                            </DropdownMenuLabel>
                            {user.account_status !== "Active" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleUpdateStatus(user.id, "Active")
                                }
                                className="text-green-400 hover:text-green-300 focus:text-green-300 focus:bg-green-500/10 cursor-pointer"
                              >
                                <ShieldCheck size={14} className="mr-2" />
                                Approve (Active)
                              </DropdownMenuItem>
                            )}
                            {user.account_status !== "Suspended" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleUpdateStatus(user.id, "Suspended")
                                }
                                className="text-amber-400 hover:text-amber-300 focus:text-amber-300 focus:bg-amber-500/10 cursor-pointer"
                              >
                                <Ban size={14} className="mr-2" />
                                Suspend
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuGroup>

                          <DropdownMenuSeparator className="bg-white/10" />
                          <DropdownMenuItem
                            onClick={() => setDeleteTarget(user)}
                            className="text-red-400 hover:text-red-300 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
                          >
                            <Trash2 size={14} className="mr-2" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                  </Fragment>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="bg-[#0f2a16] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Delete User</DialogTitle>
            <DialogDescription className="text-white/50">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white/90">
                {deleteTarget?.full_name}
              </span>{" "}
              ({deleteTarget?.profile_id})? This action cannot be undone and will
              also remove their household and pet records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="bg-white/5 border-white/10 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteUser}
              disabled={deleting}
              className="bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 hover:text-red-300"
            >
              {deleting ? (
                <Loader2 size={14} className="animate-spin mr-2" />
              ) : (
                <Trash2 size={14} className="mr-2" />
              )}
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
