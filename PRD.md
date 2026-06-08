# Product Requirements Document (PRD)

## 1. PROJECT OVERVIEW
* **Project Title:** PAWSPORT: Carmona Household Pet Care
* **Software Type:** Responsive Web Application
* **Category:** Public Health & Local Governance
* **Beneficiary:** Barangay officials, local health workers, and household pet owners in Barangay Carmona.
* **Abstract:** A centralized web application for tracking household-level pet ownership (cats and dogs) and anti-rabies vaccination timelines. The system monitors the history of pet vaccinations to maintain community safety and ensure local regulatory compliance.

## 2. TECHNICAL STACK
* **Frontend Framework:** Next.js 16 (App Router)
* **Language:** TypeScript
* **Styling Framework:** Tailwind CSS v4
* **UI Components:** shadcn/ui
* **Database & Authentication:** Supabase (PostgreSQL)
* **Date Utilities:** date-fns

## 3. CORE FEATURES & REQUIREMENTS

### A. Authentication & Role-Based Access Control (RBAC)
* Admin and Facilitator roles managed by Supabase Row Level Security (RLS).
* Secure login interface.

### B. Dashboard
* High-level statistical overview of registered households and pets.
* Visualization of registration trends.
* At-a-glance vaccination summaries detailing fully vaccinated, expiring soon, and overdue pets.

### C. Household Management
* Registration and management of families within Barangay Carmona by their Purok/Zone.
* View assigned pets registered under each household head.

### D. Pet Registry
* Complete pet profile database separating Dogs and Cats.
* Track individual pet conditions (Active, Deceased, Relocated).

### E. Vaccination Tracking System
* Date calculation logic to automatically flag expiring vaccines.
* Status Indicators:
  * **Valid:** Expiration > 30 Days.
  * **Upcoming Renewal:** Expiration <= 30 Days.
  * **Overdue:** Expiration passed.

## 4. UI/UX & BRANDING GUIDELINES
* **Primary Green:** `#11913C`
* **Dark Olive:** `#3D4A3E`
* **Muted Green:** `#A0AFA0`
* **Medical Blue:** `#0092D4`
* Fast, responsive, and intuitive interface designed for health workers handling local governance and tracking.
