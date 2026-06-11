-- =============================================
-- PAWSPORT: Carmona Household Pet Care
-- Database Schema for Supabase / PostgreSQL
-- =============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. PROFILES
-- =============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id VARCHAR(20) UNIQUE NOT NULL,  -- "PWS-A###" (Admin), "PWS-E###" (Encoder), or "CAR-####" (Member)
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('Admin', 'Encoder', 'Member')),
  account_status VARCHAR(20) DEFAULT 'Pending' CHECK (account_status IN ('Pending', 'Active', 'Suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. HOUSEHOLDS
-- =============================================
CREATE TABLE households (
  id VARCHAR(20) PRIMARY KEY, -- "CAR-####"
  head_of_family VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  contact_number VARCHAR(20),
  email_address VARCHAR(255),
  has_pets BOOLEAN DEFAULT FALSE,
  registered_by VARCHAR(20) REFERENCES profiles(profile_id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 3. PETS
-- =============================================
CREATE TABLE pets (
  id VARCHAR(30) PRIMARY KEY, -- "CAR-####-D01" / "CAR-####-C01" (Household) | "CAR-B###-D01" / "CAR-B###-C01" (Barangay)
  household_id VARCHAR(20) REFERENCES households(id) ON DELETE CASCADE, -- NULL if barangay-owned
  name VARCHAR(255) NOT NULL,
  species VARCHAR(10) NOT NULL CHECK (species IN ('Dog', 'Cat')),
  breed VARCHAR(100),
  gender VARCHAR(10) NOT NULL CHECK (gender IN ('Male', 'Female')),
  status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Deceased', 'Relocated', 'Pending Approval')),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 4. VACCINATION RECORDS
-- =============================================
CREATE TABLE vaccination_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id VARCHAR(30) NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  vaccine_type VARCHAR(100) NOT NULL,
  batch_number VARCHAR(100),
  date_administered DATE,
  expiration_date DATE,
  status VARCHAR(20) DEFAULT 'Administered' CHECK (status IN ('Administered', 'Pending Approval', 'Scheduled')),
  scheduled_date DATE,
  administered_by VARCHAR(255),
  encoded_by VARCHAR(20) REFERENCES profiles(profile_id) ON UPDATE CASCADE ON DELETE SET NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES for performance
-- =============================================
CREATE INDEX idx_pets_household ON pets(household_id);
CREATE INDEX idx_vaccination_pet ON vaccination_records(pet_id);
CREATE INDEX idx_vaccination_expiration ON vaccination_records(expiration_date);
CREATE INDEX idx_households_address ON households(address);
CREATE INDEX idx_profiles_role ON profiles(role);

-- =============================================
-- ROW LEVEL SECURITY (RLS) Policies
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaccination_records ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Profiles: Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'Admin'
    )
  );

-- Profiles: Admins can manage profiles
CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'Admin'
    )
  );

-- Profiles: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Profiles: Users can delete their own profile
CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE
  USING (auth.uid() = id);

-- Profiles: Admins can delete profiles
CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'Admin'
    )
  );

-- Households: All active users can view
CREATE POLICY "All active users can view households"
  ON households FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p 
      WHERE p.id = auth.uid() AND p.account_status = 'Active'
    )
  );

-- Households: Staff can create
CREATE POLICY "Staff can create households"
  ON households FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- Households: Admins can update
CREATE POLICY "Admins can update households"
  ON households FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'Admin'
    )
  );

-- Households: Staff can delete
CREATE POLICY "Staff can delete households"
  ON households FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- Households: Users can update own household
CREATE POLICY "Users can update own household"
  ON households FOR UPDATE
  USING ( email_address = auth.jwt()->>'email' );

-- Pets: All active users can view
CREATE POLICY "All active users can view pets"
  ON pets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.account_status = 'Active'
    )
  );

-- Pets: Active users can create pets
CREATE POLICY "Active users can create pets"
  ON pets FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.account_status = 'Active'
    )
  );

-- Pets: Staff can update
CREATE POLICY "Staff can update pets"
  ON pets FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- Pets: Staff can delete
CREATE POLICY "Staff can delete pets"
  ON pets FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- Vaccination Records: All active users can view
CREATE POLICY "All active users can view vaccination records"
  ON vaccination_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.account_status = 'Active'
    )
  );

-- Vaccinations: Active users can create vaccinations
CREATE POLICY "Active users can create vaccinations"
  ON vaccination_records FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.account_status = 'Active'
    )
  );

-- Vaccinations: Staff can update
CREATE POLICY "Staff can update vaccinations"
  ON vaccination_records FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- Vaccinations: Staff can delete
CREATE POLICY "Staff can delete vaccinations"
  ON vaccination_records FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
    )
  );

-- =============================================
-- AUTO-PROFILE & HOUSEHOLD CREATION ON SIGN UP
-- =============================================

-- Sequence for generating unique Carmona member IDs
CREATE SEQUENCE IF NOT EXISTS carmona_member_seq START WITH 1;

-- Trigger function: runs after a new user is inserted into auth.users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  new_profile_id TEXT;
  user_full_name TEXT;
  user_contact TEXT;
  -- Individual address fields
  addr_house_no TEXT;
  addr_street_name TEXT;
  addr_barangay TEXT;
  addr_city TEXT;
  addr_zip TEXT;
  -- Formatted address
  user_address TEXT;
  DECLARE
  max_num INTEGER;
BEGIN
  -- Find the highest existing Member ID (e.g. CAR-0001 -> 1)
  SELECT COALESCE(MAX(SUBSTRING(profile_id FROM 5)::INTEGER), 0)
  INTO max_num
  FROM public.profiles
  WHERE profile_id LIKE 'CAR-%';

  new_profile_id := 'CAR-' || LPAD((max_num + 1)::TEXT, 4, '0');

  -- Read metadata passed from supabase.auth.signUp({ options: { data: {...} } })
  user_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', 'Unknown');
  user_contact   := COALESCE(NEW.raw_user_meta_data->>'contact_number', '');

  -- Read individual address fields from metadata
  addr_house_no    := COALESCE(NEW.raw_user_meta_data->>'house_no', '');
  addr_street_name := COALESCE(NEW.raw_user_meta_data->>'street_name', '');
  addr_barangay    := COALESCE(NEW.raw_user_meta_data->>'barangay', '');
  addr_city        := COALESCE(NEW.raw_user_meta_data->>'city', '');
  addr_zip         := COALESCE(NEW.raw_user_meta_data->>'zip_code', '');

  -- Format address: "House No. Street Name Street, Barangay X, City City ZIP"
  -- Example: 1589 A. Mendoza Street, Barangay Carmona, Makati City 1207
  user_address := addr_house_no || ' ' || addr_street_name || ' Street, '
               || 'Barangay ' || addr_barangay || ', '
               || addr_city || ' City ' || addr_zip;

  -- Fallback: if the old single 'address' field was passed instead
  IF addr_house_no = '' AND addr_street_name = '' THEN
    user_address := COALESCE(NEW.raw_user_meta_data->>'address', '');
  END IF;

  -- Insert into profiles
  INSERT INTO public.profiles (id, profile_id, full_name, role, account_status)
  VALUES (NEW.id, new_profile_id, user_full_name, 'Member', 'Pending');

  -- Insert into households
  INSERT INTO public.households (id, head_of_family, address, contact_number, email_address, has_pets, registered_by)
  VALUES (
    new_profile_id,
    user_full_name,
    user_address,
    user_contact,
    NEW.email,
    FALSE,
    new_profile_id
  );

  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Allow new users to insert their own profile (needed for the trigger running as SECURITY DEFINER)
CREATE POLICY "Allow trigger to insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- Allow new users to insert their own household
CREATE POLICY "Allow trigger to insert households"
  ON households FOR INSERT
  WITH CHECK (true);

-- =============================================
-- 5. STORAGE POLICIES (pet-photos bucket)
-- =============================================
-- Note: Buckets are created via dashboard or admin scripts
-- Public read access to pet photos
CREATE POLICY "Public Access to Pet Photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'pet-photos');

-- Allow active users to insert pet photos
CREATE POLICY "Allow Active Users to Insert Pet Photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'pet-photos' 
    AND (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.account_status = 'Active'
      )
    )
  );

-- Allow staff to update pet photos
CREATE POLICY "Allow Staff to Update Pet Photos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'pet-photos'
    AND (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
      )
    )
  );

-- Allow staff to delete pet photos
CREATE POLICY "Allow Staff to Delete Pet Photos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'pet-photos'
    AND (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role IN ('Admin', 'Encoder')
      )
    )
  );

-- =============================================
-- 6. ROLE CHANGE AUTO-ID GENERATION
-- =============================================
-- Sequences are no longer used; using dynamic MAX() + 1 instead

CREATE OR REPLACE FUNCTION handle_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  max_num INTEGER;
BEGIN
  -- Only trigger if the role actually changed
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NEW.role = 'Admin' THEN
      SELECT COALESCE(MAX(SUBSTRING(profile_id FROM 6)::INTEGER), 0)
      INTO max_num FROM public.profiles WHERE profile_id LIKE 'PWS-A%';
      NEW.profile_id := 'PWS-A' || LPAD((max_num + 1)::TEXT, 3, '0');
      
    ELSIF NEW.role = 'Encoder' THEN
      SELECT COALESCE(MAX(SUBSTRING(profile_id FROM 6)::INTEGER), 0)
      INTO max_num FROM public.profiles WHERE profile_id LIKE 'PWS-E%';
      NEW.profile_id := 'PWS-E' || LPAD((max_num + 1)::TEXT, 3, '0');
      
    ELSIF NEW.role = 'Member' THEN
      SELECT COALESCE(MAX(SUBSTRING(profile_id FROM 5)::INTEGER), 0)
      INTO max_num FROM public.profiles WHERE profile_id LIKE 'CAR-%';
      NEW.profile_id := 'CAR-' || LPAD((max_num + 1)::TEXT, 4, '0');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_profile_role_update
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_role_change();

