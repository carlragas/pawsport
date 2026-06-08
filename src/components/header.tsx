"use client";

import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="pl-12 lg:pl-0">
          <h1 className="text-xl font-bold text-dark-olive">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Search..."
              className="pl-9 w-64 h-9 bg-muted/50 border-transparent focus:border-brand"
            />
          </div>
          <Button variant="ghost" size="icon" className="relative">
            <Bell size={18} className="text-dark-olive" />
            <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-destructive text-white border-0">
              3
            </Badge>
          </Button>
        </div>
      </div>
    </header>
  );
}
