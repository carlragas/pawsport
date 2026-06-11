import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  options?: number[];
}

export function PaginationControls({
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  options = [5, 10, 20, 50],
}: PaginationControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full text-sm text-white/70">
      <div className="flex items-center gap-3">
        <span className="font-medium text-white/50">Show:</span>
        <div className="flex items-center gap-1.5">
          {options.map((option) => (
            <Button
              key={option}
              variant="outline"
              size="sm"
              onClick={() => onItemsPerPageChange(option)}
              className={`h-8 px-3 rounded-md transition-all ${
                itemsPerPage === option
                  ? "bg-white/10 border-white/20 text-white font-medium shadow-sm"
                  : "bg-transparent border-transparent text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              {option}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft size={16} />
        </Button>
        <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white font-medium text-xs tracking-wide">
          Page {currentPage} of {Math.max(1, totalPages)}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
