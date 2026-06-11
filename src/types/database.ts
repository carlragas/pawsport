// TypeScript interfaces matching the Supabase/PostgreSQL schema

export type UserRole = "Admin" | "Facilitator";
export type PetSpecies = "Dog" | "Cat";
export type PetGender = "Male" | "Female";
export type PetStatus = "Active" | "Deceased" | "Relocated";

export interface StaffProfile {
  id: string;
  staff_id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Household {
  id: string;
  head_of_family: string;
  address: string;
  contact_number: string | null;
  email_address?: string | null;
  registered_by: string | null;
  created_at: string;
}

export interface Pet {
  id: string;
  household_id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  gender: PetGender;
  status: PetStatus;
  created_at?: string;
}

export interface VaccinationRecord {
  id: string;
  pet_id: string;
  vaccine_type: string;
  date_administered: string;
  expiration_date: string;
  administered_by: string | null;
  remarks: string | null;
  created_at?: string;
}

// Extended types with joined data
export interface PetWithHousehold extends Pet {
  households?: Household;
}

export interface VaccinationWithPet extends VaccinationRecord {
  pets?: PetWithHousehold;
}

export interface HouseholdWithPets extends Household {
  pets?: Pet[];
}

// Vaccination status types
export type VaccinationStatus = "Valid" | "Upcoming Renewal" | "Overdue" | "No Record" | "Scheduled" | "Pending Approval";
