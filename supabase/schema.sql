-- =============================================
-- PAWSPORT: Carmona Household Pet Care
-- Database Schema for Supabase / PostgreSQL
-- =============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. STAFF PROFILES
-- =============================================
CREATE TABLE staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  staff_id VARCHAR(20) UNIQUE NOT NULL,  -- "CPE-A###" for Admins, "CPE-F###" for Facilitators
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('Admin', 'Facilitator')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. HOUSEHOLDS
-- =============================================
CREATE TABLE households (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  head_of_family VARCHAR(255) NOT NULL,
  address_purok VARCHAR(255) NOT NULL,  -- Purok/Zone inside Brgy. Carmona
  contact_number VARCHAR(20),
  registered_by VARCHAR(20) REFERENCES staff_profiles(staff_id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 3. PETS
-- =============================================
CREATE TABLE pets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  species VARCHAR(10) NOT NULL CHECK (species IN ('Dog', 'Cat')),
  breed VARCHAR(100),
  gender VARCHAR(10) NOT NULL CHECK (gender IN ('Male', 'Female')),
  status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Deceased', 'Relocated')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 4. VACCINATION RECORDS
-- =============================================
CREATE TABLE vaccination_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  vaccine_type VARCHAR(100) NOT NULL,
  date_administered DATE NOT NULL,
  expiration_date DATE NOT NULL,
  administered_by VARCHAR(255),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES for performance
-- =============================================
CREATE INDEX idx_pets_household ON pets(household_id);
CREATE INDEX idx_vaccination_pet ON vaccination_records(pet_id);
CREATE INDEX idx_vaccination_expiration ON vaccination_records(expiration_date);
CREATE INDEX idx_households_purok ON households(address_purok);
CREATE INDEX idx_staff_role ON staff_profiles(role);

-- =============================================
-- ROW LEVEL SECURITY (RLS) Policies
-- =============================================

-- Enable RLS on all tables
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaccination_records ENABLE ROW LEVEL SECURITY;

-- Staff can read their own profile
CREATE POLICY "Staff can view own profile"
  ON staff_profiles FOR SELECT
  USING (auth.uid() = id);

-- Admins can view all staff profiles
CREATE POLICY "Admins can view all staff"
  ON staff_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );

-- Admins can manage staff
CREATE POLICY "Admins can insert staff"
  ON staff_profiles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );

-- All authenticated staff can view households
CREATE POLICY "Authenticated staff can view households"
  ON households FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- All authenticated staff can create households
CREATE POLICY "Authenticated staff can create households"
  ON households FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Admins can update/delete households
CREATE POLICY "Admins can update households"
  ON households FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );

CREATE POLICY "Admins can delete households"
  ON households FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );

-- All authenticated staff can view pets
CREATE POLICY "Authenticated staff can view pets"
  ON pets FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- All authenticated staff can manage pets
CREATE POLICY "Authenticated staff can create pets"
  ON pets FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated staff can update pets"
  ON pets FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Admins can delete pets
CREATE POLICY "Admins can delete pets"
  ON pets FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );

-- All authenticated staff can view vaccination records
CREATE POLICY "Authenticated staff can view vaccinations"
  ON vaccination_records FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- All authenticated staff can manage vaccination records
CREATE POLICY "Authenticated staff can create vaccinations"
  ON vaccination_records FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated staff can update vaccinations"
  ON vaccination_records FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Admins can delete vaccination records
CREATE POLICY "Admins can delete vaccinations"
  ON vaccination_records FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles sp
      WHERE sp.id = auth.uid() AND sp.role = 'Admin'
    )
  );
