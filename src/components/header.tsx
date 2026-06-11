"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-[#0a1f10]/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="pl-12 lg:pl-0">
          <h1 className="text-xl font-bold text-white/90">{title}</h1>
          {description && (
            <p className="text-sm text-white/50 mt-0.5">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <Input
              placeholder="Search..."
              className="pl-9 w-64 h-9 bg-white/5 border border-white/10 focus:border-brand text-white placeholder:text-white/30"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
