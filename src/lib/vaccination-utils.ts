import { differenceInDays, isBefore, parseISO, format } from "date-fns";
import type { VaccinationStatus } from "@/types/database";

/**
 * Determines the vaccination status based on expiration date.
 * - "Overdue": expiration_date is in the past
 * - "Upcoming Renewal": expiration_date is within the next 30 days
 * - "Valid": expiration_date is more than 30 days away
 */
export function getVaccinationStatus(expirationDate: string | null): VaccinationStatus {
  if (!expirationDate) return "No Record";
  
  const today = new Date();
  const expiry = parseISO(expirationDate);
  const daysUntilExpiry = differenceInDays(expiry, today);

  if (isBefore(expiry, today)) {
    return "Overdue";
  }
  if (daysUntilExpiry <= 30) {
    return "Upcoming Renewal";
  }
  return "Valid";
}

/**
 * Returns the number of days until (or since) a vaccine expires.
 * Negative values mean overdue by that many days.
 */
export function getDaysUntilExpiry(expirationDate: string | null): number {
  if (!expirationDate) return 9999;
  const today = new Date();
  const expiry = parseISO(expirationDate);
  return differenceInDays(expiry, today);
}

/**
 * Format a date string for display (e.g., "Jun 8, 2026")
 */
export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  return format(parseISO(dateStr), "MMM d, yyyy");
}

/**
 * Returns CSS classes/colors for vaccination status badges.
 */
export function getStatusColor(status: VaccinationStatus): {
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case "Valid":
      return {
        bg: "bg-brand/10",
        text: "text-brand",
        border: "border-brand/20",
      };
    case "Upcoming Renewal":
      return {
        bg: "bg-medical-blue/10",
        text: "text-medical-blue",
        border: "border-medical-blue/20",
      };
    case "Overdue":
      return {
        bg: "bg-destructive/10",
        text: "text-destructive",
        border: "border-destructive/20",
      };
    case "Scheduled":
      return {
        bg: "bg-brand/10",
        text: "text-brand",
        border: "border-brand/20",
      };
    case "Pending Approval":
      return {
        bg: "bg-amber-500/10",
        text: "text-amber-500",
        border: "border-amber-500/20",
      };
    case "No Record":
    default:
      return {
        bg: "bg-white/10",
        text: "text-white/50",
        border: "border-white/20",
      };
  }
}
