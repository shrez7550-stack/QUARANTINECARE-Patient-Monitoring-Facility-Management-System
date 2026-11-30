# QUARANTINECARE
### Patient Monitoring and Facility Management System

> **Developed for the FactWise Technical Product Manager Campus Assessment**  
> *A production-ready Next.js 14, React 18, TypeScript, and Tailwind CSS enterprise healthcare application designed for viral quarantine operations, clinical triage, physician round coordination, 3-day fever-free discharge verification, and epidemiological surveillance.*

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System)

### 🔗 Live Links & Repository
- **GitHub Repository:** [https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System](https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System)
- **1-Click Instant Vercel Deploy Link:** [Deploy on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System)
- **Comprehensive FactWise TPM Submission (Q1–Q4):** [FACTWISE_TPM_SUBMISSION.md](./FACTWISE_TPM_SUBMISSION.md)

---

## 🏥 Executive Summary & Business Context

QuarantineCare solves the critical operational breakdowns of a 74-bed viral quarantine and treatment facility operating under severe resource constraints:

- **Bed Capacity:** Maximum capacity of 74 patients, operating at 100% occupancy.
- **Virus Characteristics:** Primary symptom is prolonged fever; treatment mortality benchmark ceiling is **15%**, and target treatment success floor is **85%**.
- **Clinical Discharge Criterion:** A patient is considered cured once they have reported **three full consecutive calendar days without fever**.
- **Daily Operating Rhythm:** Every active patient must receive a morning temperature measurement from a nurse, followed subsequently by a doctor bedside round on the same day.

### Problems Solved:
1. **No More Lost Paper Journals:** Temperatures were manually jotted down in notebooks with no real-time status.
2. **Eliminated Duplicate & Missed Measurements:** Nurses now work from an active queue that blocks duplicate entries on the same day.
3. **Sequenced Doctor Bedside Rounds:** Doctors are physically prevented from conducting bedside visits before nursing vitals are recorded, saving valuable physician time.
4. **Automated 3-Day Fever-Free Streak Evaluation:** Cured patients are immediately flagged for discharge, freeing beds promptly.
5. **Capacity Guard & Rapid Admissions:** 74-bed limit is strictly guarded; discharges automatically release beds for new intake.
6. **Live Epidemiological Surveillance:** Closed-case mortality and treatment success rates are tracked against the 15% and 85% benchmarks with automated alerting.

---

## 🛠️ Technology Stack & Architecture

- **Framework:** Next.js 14 (App Router, Server & Client Components)
- **Language:** TypeScript 5 (Strict type checking)
- **Styling:** Tailwind CSS (Enterprise healthcare palette: Deep navy `#0f172a`, clinical blue `#2563eb`, emerald `#10b981`, amber `#f59e0b`, alert red `#ef4444`)
- **Iconography:** Lucide React
- **Analytics & Data Visualization:** Recharts (Chronological vital signs curves & benchmark comparisons)
- **Effects:** Canvas Confetti (Celebration on verified cure & discharge)
- **Persistence Layer:** Zero-dependency, client-side browser `localStorage` database with comprehensive entity schemas and audited state transitions. Works instantly out-of-the-box without requiring external database provisioning or API keys.

---

## 👥 User Roles & Access Control Matrix (Q1 Answer)

QuarantineCare features a **Demo Role Switcher** in the top bar and sidebar, enabling evaluators to test all three user personas without login friction:

| Role | Primary Responsibilities | Permitted Actions | Enforced Restrictions |
| :--- | :--- | :--- | :--- |
| **Nurse (RN)**<br>*(Nurse Sarah Jenkins)* | Daily vital signs capture, triage monitoring, unblocking physician rounds. | • View active quarantine cohort<br>• Record single daily temperature in Celsius<br>• Add clinical observation notes<br>• Submit audited corrections for errors<br>• Inspect vital signs history | ❌ Cannot complete doctor rounds<br>❌ Cannot recommend discharge<br>❌ Cannot confirm discharge<br>❌ Cannot admit new patients<br>❌ Cannot modify outcome analytics |
| **Doctor (MD)**<br>*(Dr. Robert Chen)* | Bedside consultations, evaluating fever curves, certifying cure criteria. | • View patients ready for rounds<br>• Complete daily bedside round with consultation notes<br>• View 3-day fever-free streak evidence<br>• Recommend eligible cured patients for discharge<br>• Review historical clinical trajectory | ❌ Cannot visit before nurse records temp<br>❌ Cannot conduct duplicate daily rounds<br>❌ Cannot recommend discharge before 3 full days<br>❌ Cannot confirm administrative release |
| **Administrator (MHA)**<br>*(Maria Santos)* | Facility operations, 74-bed capacity allocation, discharge confirmation, outcomes surveillance. | • Guard 74-bed capacity ceiling<br>• Register new patient admissions when beds free<br>• Confirm doctor discharge recommendations<br>• Release beds back to available pool<br>• Record closed-case final outcomes<br>• Configure clinician-approved fever threshold<br>• Inspect full compliance audit trail | ❌ Cannot confirm discharge without doctor recommendation<br>❌ Cannot admit beyond 74 beds<br>❌ Cannot conduct clinical nursing or doctor visits |

---

## 🧠 Critical Business Logic & Specifications (Q3 Answer)

### 1. Three-Full-Day Fever-Free Discharge Rule
- **Mandate:** A patient is considered cured only after three FULL consecutive completed calendar days without fever.
- **Configurable Clinical Threshold:** The assessment does not hardcode a fever threshold. It is configured in Facility Settings (e.g. `37.8°C`). Temperatures `< 37.8°C` are fever-free; temperatures `≥ 37.8°C` count as fever.
- **Completed Days Only:** Incomplete current days (today) do **not** count toward the 3 full days. The evaluator checks Day -1 (yesterday), Day -2 (2 days ago), and Day -3 (3 days ago).
- **Streak Continuity:** Any missing temperature record or fever reading on any of those 3 days resets the consecutive streak.

### 2. Temporal Doctor Round Sequencing
- A doctor cannot conduct a round before nursing vitals are logged for today.
- If a doctor attempts to visit a patient without today's reading, the system renders a prominent warning:  
  *`"Patient temperature has not been recorded today. Please ensure nursing measurement is completed before the doctor visit."`*
- Duplicate visits on the same calendar day are blocked.

### 3. Capacity Safeguard (74 Beds Hard Limit)
- When occupancy is `74/74`, new admissions are disabled with the notice:  
  *`"Facility is at full capacity. No beds are currently available."`*
- Confirming an administrative discharge decrements occupancy to `73` and releases a room, instantly enabling intake.

### 4. Surveillance Analytics Formulas
- **Mortality Rate:** `(Total Deaths / Total Closed Cases) × 100`
- **Treatment Success Rate:** `(Total Recoveries / Total Closed Cases) × 100`
- **Active patients are strictly excluded from the denominator.** If mortality exceeds 15.0%, a prominent red alert is triggered across administrative dashboards.

### 5. Audited Clinical Corrections
- Direct overwrites are prohibited. If an existing temperature reading must be updated, the user must provide an audited justification (minimum 5 characters), which is permanently archived with previous value, corrected value, clinician identity, and timestamp.

---

## 🧪 Pre-Seeded Demonstration Scenarios

The application initializes with **74 active patients (100% capacity)** and specific scenario patients for evaluation:

- **Patient QC-001 (Room 101):** Active, admission 5 days ago. **NO temperature recorded today.** Appears in Nurse Pending Queue. Doctor round is blocked until taken. Ready for **Test 1 & 2**.
- **Patient QC-002 (Room 102):** Active, temperature recorded today (`37.1°C`). Status: **Ready for Doctor Visit.** Ready for **Test 3 & 4**.
- **Patient QC-003 (Room 103):** Active, **completed 3 full consecutive historical fever-free days** (`36.6°C`, `36.5°C`, `36.7°C` all `< 37.8°C`). Status: **Eligible for Discharge.** Ready for **Test 5 & 8**.
- **Patient QC-004 (Room 104):** Active, experienced a **fever spike on Day -2 (`38.6°C`)**. Demonstrates streak reset to `1/3 days` (Not eligible). Ready for **Test 6**.
- **Patient QC-005 (Room 105):** Active, **missing measurement on Day -2**. Demonstrates that a missing record breaks the streak. Ready for **Test 7**.
- **QC-006 to QC-074:** Remaining 69 active patients filling rooms 106 to 174 with diverse clinical profiles.
- **Historical Closed Cases:** 12 closed cases (10 Recovered, 2 Deaths = 16.7% mortality, demonstrating the `> 15%` benchmark alert out of the box).

---

## 📐 FactWise Sprint Planning Solution (Q4 Knapsack Optimization)

### Problem:
- Velocity: `25.0 Story Points`.
- Planned Stories: `3 × 5.0 = 15.0 Story Points`.
- Remaining Capacity: `10.0 Story Points`.
- Value Weightings: Low = `1`, Medium = `3X Low = 3`, High = `2X Medium = 6`.

### Feature Table & Value Density:
| Feature | Priority | Effort (Pts) | Value Units | Value / Effort Ratio | Decision |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **A** | High | 1.0 | 6 | **6.00** | **SELECTED** |
| **B** | High | 3.0 | 6 | **2.00** | **SELECTED** |
| **C** | High | 5.0 | 6 | 1.20 | *Omitted (Too heavy)* |
| **D** | Medium | 2.0 | 3 | **1.50** | **SELECTED** |
| **E** | Medium | 3.0 | 3 | 1.00 | *Omitted (Low density)* |
| **F** | Medium | 1.0 | 3 | **3.00** | **SELECTED** |
| **G** | Low | 0.4 | 1 | **2.50** | **SELECTED** |
| **H** | Low | 0.5 | 1 | **2.00** | **SELECTED** |
| **I** | Low | 0.3 | 1 | **3.33** | **SELECTED** |
| **J** | Low | 0.1 | 1 | **10.00** | **SELECTED** |

### Mathematical Proof of Optimal Solution:
- **Optimal Feature Set:** `A + B + F + D + J + I + G + H`
- **Total Effort:** `1.0 + 3.0 + 1.0 + 2.0 + 0.1 + 0.3 + 0.4 + 0.5 = 8.3 Story Points`
- **Total Value Delivered:** `6 + 6 + 3 + 3 + 1 + 1 + 1 + 1 = 22 Value Units`
- **Result:** Delivers the **absolute maximum value (22 units)** possible within the 10-point limit while leaving a **1.7-point safety buffer** (minimizing effort to 8.3 points).
- The comprehensive mathematical proof, formula, and step-by-step breakdown are documented in [FACTWISE_TPM_SUBMISSION.md](./FACTWISE_TPM_SUBMISSION.md).

---

## 🚀 Getting Started & Local Development

### Prerequisites:
- Node.js `18.x` or higher (tested on Node v20 & v26)
- npm or pnpm

### Quick Start:
```bash
# 1. Install dependencies
npm install

# 2. Build for production (verifies static generation and type safety)
npm run build

# 3. Start production server
npm run start
# Application runs at http://localhost:3000

# Alternatively, run development mode:
npm run dev
```

---

## ☁️ Deployment to Vercel

QuarantineCare is pre-configured for instant zero-config deployment to Vercel:

1. Push this repository to GitHub or GitLab.
2. In Vercel, click **"Add New Project"** and import the repository.
3. Keep default settings:
   - Framework Preset: `Next.js`
   - Root Directory: `./`
   - Build Command: `next build`
   - Output Directory: `.next`
4. Click **Deploy**.
5. The application will be live immediately with all demo data and role switching fully active.

---

## 🛡️ Clinical Use Disclaimer
QuarantineCare is a technical product prototype designed for operational workflow coordination and the FactWise evaluation assessment. Clinical fever thresholds, antipyretic delivery schedules, and discharge readiness must be verified by licensed medical professionals.
