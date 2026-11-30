# FACTWISE TECHNICAL PRODUCT MANAGER ASSESSMENT
## Campus Assessment Submission: QuarantineCare Patient Monitoring & Facility Management System

**Candidate Role:** Technical Product Manager  
**Submission Title:** `FactWise TPM Submission`  
**Application Name:** **QUARANTINECARE** — Patient Monitoring and Facility Management System  
**Framework & Tech Stack:** Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS, Recharts, Lucide React, Client-Side LocalStorage Persistence  
**GitHub Repository:** [https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System](https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System)  
**1-Click Vercel Deploy:** [https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System)

---

## 1. Executive Summary & Problem Diagnosis

A viral quarantine and treatment center operating under high-intensity emergency conditions faces critical workflow breakdown:
- **Facility Capacity:** Fixed at 74 quarantine beds, operating at 100% capacity (74 active patients, 0 available beds).
- **Disease Characteristics:** Primary symptom is prolonged fever. Baseline viral mortality benchmark ceiling is **15%**; treatment success benchmark floor is **85%**.
- **Head Doctor Cure Mandate:** A patient is considered cured once they report **three full consecutive calendar days without fever**.
- **Daily Operational Dependency:** Every active patient must receive a morning temperature measurement by a nurse, followed subsequently by a doctor bedside round on the same day.

### The Breakdown (Current Reality):
1. **Paper Journal Inefficiencies:** Temperatures recorded in physical paper notebooks led to missing data, transcription errors, and zero real-time operational visibility.
2. **Duplicate & Omitted Measurements:** Patients received multiple measurements on some shifts and none on others.
3. **Erratic Doctor Rounds:** Doctors arrived before vitals were taken, forcing physicians to waste precious minutes measuring temperatures themselves or backtracking.
4. **Discharge Delays & Bed Stagnation:** Cured patients remained in beds for extra days because doctors failed to promptly notify administration, preventing incoming patients from being admitted.
5. **No Statistical Governance:** The facility had no automated method to measure its performance against the 15% mortality ceiling or the 85% treatment success floor.

---

## 2. Question 1 (Q1): User Personas, Features & Relevant Actions Matrix

To eliminate operational friction and avoid cross-role confusion, **QuarantineCare establishes three distinct user personas** with enforced Role-Based Access Control (RBAC):

```
┌─────────────────┐       Takes Temp      ┌─────────────────────────┐
│   NURSE (RN)    ├──────────────────────►│ Daily Measurement Queue │
└─────────────────┘                       └───────────┬─────────────┘
                                                      │ Unlocks
                                                      ▼
┌─────────────────┐       Evaluates Cure  ┌─────────────────────────┐
│   DOCTOR (MD)   ├──────────────────────►│ 3-Day Fever-Free Engine │
└─────────────────┘                       └───────────┬─────────────┘
                                                      │ Recommends
                                                      ▼
┌─────────────────┐       Releases Bed    ┌─────────────────────────┐
│ ADMINISTRATOR   ├──────────────────────►│ Discharge Queue & Intake│
└─────────────────┘                       └─────────────────────────┘
```

### Detailed Role Matrix

| User Type | Core Responsibilities | Key Features & Permitted Actions | Enforced System Restrictions |
| :--- | :--- | :--- | :--- |
| **Nurse (RN)**<br>*(e.g., Nurse Sarah Jenkins)* | • Morning vital signs triage<br>• Temperature tracking<br>• Clinical observation logging | • View active quarantine cohort<br>• Search patients by name, room, or ID<br>• Record single daily temperature in Celsius<br>• Add clinical observation notes<br>• Submit audited corrections for clerical errors<br>• Inspect historical temperature charts | ❌ Cannot complete doctor bedside rounds<br>❌ Cannot recommend patient discharge<br>❌ Cannot confirm administrative discharge<br>❌ Cannot admit new patients<br>❌ Cannot alter closed-case epidemiological statistics<br>❌ Cannot silently overwrite historical readings |
| **Doctor (MD)**<br>*(e.g., Dr. Robert Chen)* | • Daily bedside rounds<br>• Clinical consultation review<br>• 3-day fever-free streak evaluation<br>• Discharge recommendations | • View sequenced doctor-round queue<br>• Conduct bedside rounds with consultation notes<br>• View historical vital sign curves and fever trajectory<br>• Inspect 3-day fever-free audit breakdown<br>• Submit formal discharge recommendations for cured patients | ❌ Cannot conduct round before nurse records temp<br>❌ Cannot conduct duplicate daily rounds on same patient<br>❌ Cannot recommend discharge before 3 full days are met<br>❌ Cannot perform administrative bed release/discharge confirmation |
| **Administrator (MHA)**<br>*(e.g., Maria Santos)* | • Facility bed capacity management<br>• Patient intake & release<br>• Quality & outcomes surveillance<br>• Clinical settings governance | • Guard 74-bed capacity ceiling<br>• Register new admissions when beds available<br>• Review doctor discharge recommendations<br>• Confirm administrative discharge and release bed<br>• Record closed-case final outcomes (Recovered vs Fatal)<br>• Monitor mortality vs 15% and success vs 85% benchmarks<br>• Configure clinician-approved fever threshold<br>• Inspect comprehensive compliance audit trail | ❌ Cannot confirm discharge without doctor recommendation<br>❌ Cannot admit patients when all 74 beds are occupied<br>❌ Cannot conduct clinical nursing or physician visits |

---

## 3. Question 2 (Q2): Functional Application Architecture & UI Flows

A complete, fully functional enterprise healthcare web application has been constructed in **Next.js 14, React 18, TypeScript, and Tailwind CSS**.

### Key Technical Characteristics:
- **Zero API/Payment Lock-in:** Includes an audited, self-contained local persistence layer using browser `localStorage` (`QUARANTINECARE_V1_STATE`).
- **Department Portal Switcher:** Top header and sidebar allow instant switching between the **Nurse Section**, **Doctor Section**, and **Admin Section**.
- **Factory Reset Function:** Evaluator can reset the database at any moment back to the pristine 74-bed baseline.

### Core Working UI Flows:

1. **Daily Temperature Recording (Nurse Flow):**
   - Nurse opens **Daily Temperature Queue** (prioritizes pending patients).
   - Selects **Patient QC-001** (Room 101).
   - Enters temperature in Celsius (e.g. `36.9°C`) with physiological input validation bounds (`30.0°C` to `45.0°C`).
   - Clicks **Save Temperature Record**.
   - Immediate feedback: Patient status transitions from `PENDING` to `COMPLETED`.
   - Attempting duplicate submission on the same day displays:  
     `"Temperature already recorded for this patient today. To update, please use the audited correction workflow."`

2. **Sequenced Doctor Bedside Rounds (Doctor Flow):**
   - Doctor opens **Daily Doctor Rounds Queue**.
   - If a patient has not received today's temperature (e.g., QC-001 prior to measurement), the "Complete Round" action is blocked with the message:  
     *`"Temperature measurement pending. Doctor visit cannot be completed yet."`*
   - For measured patients (e.g., QC-002), the doctor reviews the morning temperature (`37.1°C`), inputs consultation notes, and signs off.
   - Once completed, the visit status updates immediately, and duplicate visits on the same calendar day are prevented.

3. **Three-Day Fever-Free Cure Verification & Discharge (Doctor & Admin Flow):**
   - Evaluator opens **Patient QC-003** (Room 103).
   - The Cure Engine audits the last 3 completed calendar days (`Day -3: 36.6°C`, `Day -2: 36.5°C`, `Day -1: 36.7°C`, all strictly below `37.8°C`).
   - The system displays: *`"Patient has completed three full fever-free days. Discharge recommendation is available."`*
   - Doctor submits the clinical recommendation.
   - Case transfers to Administrator's **Discharge Queue**.
   - Administrator reviews evidence and clicks **Confirm Discharge**.
   - Patient status transitions to `DISCHARGED`. Occupied bed count drops from `74` to `73`; Available beds increases from `0` to `1`.

4. **Capacity-Guarded Patient Admissions (Admin Flow):**
   - At full capacity (`74/74`), admissions are disabled with the warning:  
     *`"Facility is at full capacity. No beds are currently available."`*
   - Immediately after QC-003 is discharged (leaving 1 free bed), the registration form unlocks.
   - Administrator registers a new patient (e.g. QC-075 into released Room 103), restoring capacity to `74/74`.

5. **Epidemiological Surveillance Dashboard (Admin Flow):**
   - Displays closed-case outcomes (Recoveries vs Deaths).
   - Dynamically calculates:
     $$\text{Mortality Rate} = \left(\frac{\text{Total Deaths}}{\text{Total Closed Cases}}\right) \times 100$$
     $$\text{Treatment Success Rate} = \left(\frac{\text{Total Recoveries}}{\text{Total Closed Cases}}\right) \times 100$$
   - Active patients are strictly excluded from the denominator.
   - Automatically renders a critical alert banner if mortality exceeds the 15% benchmark ceiling.

---

## 4. Question 3 (Q3): Non-Obvious Logical Constraints & Edge Cases

As a Technical Product Manager, defining the edge cases not immediately apparent in static screen designs is vital:

### 1. Incomplete Current Day Exclusion Rule
A patient cannot qualify for discharge based on today's temperature reading. Today is an active, incomplete calendar day. A patient who is afebrile at 08:00 AM may experience a severe febrile spike by 06:00 PM. The 3-day fever-free streak calculator strictly inspects **completed calendar days** (Day -1, Day -2, Day -3).

### 2. Clinical Fever Threshold Separation
The assessment brief intentionally does not specify a numerical fever threshold. The application does **not** hardcode a threshold. Instead, it provides an administrator configuration in Celsius (defaulting to `37.8°C`). Readings `< 37.8°C` are afebrile; readings `≥ 37.8°C` count as fever. If the threshold is unconfigured, discharge evaluations are halted with `"Clinical Threshold Not Configured"`.

### 3. Missing Record Streak Invalidation
If a nurse missed recording a patient's temperature on Day -2 (demonstrated by pre-seeded patient **QC-005**), that day cannot be assumed to be fever-free. The consecutive streak resets to zero, preventing premature release of an unmonitored patient.

### 4. Prohibition of Silent Overwrites (Audited Corrections)
In medical records, silent overwrites violate compliance. If a morning measurement of `38.2°C` was entered due to clerical error, editing it requires a formal correction record with previous value, corrected value, user identity, and mandatory clinical justification (e.g. `"Thermometer recalibration confirmed with axillary backup"`).

### 5. Closed-Case Statistical Denominator
When tracking facility performance against the 15% mortality ceiling, the denominator must strictly be **Closed Cases = (Total Deaths + Total Discharged Recoveries)**. Dividing by total admissions or active patients produces false statistical dilution.

---

## 5. Question 4 (Q4): Sprint Planning Knapsack Optimization

### Problem Statement & Given Parameters:
- Team Velocity: **25.0 Story Points**.
- Committed Stories: **3 stories of 5.0 points each = 15.0 Story Points**.
- Remaining Available Sprint Capacity: **25.0 - 15.0 = 10.0 Story Points**.
- Value Scaling:
  - Low Priority = **1 Unit**
  - Medium Priority = 3 × Low = **3 Units**
  - High Priority = 2 × Medium = 2 × 3 = **6 Units**

### Backlog Feature Evaluation:

| Feature | Priority | Effort (Pts) | Value Units | Value / Effort Ratio | Decision |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **A** | High | 1.0 | 6 | **6.00** | **SELECTED** |
| **B** | High | 3.0 | 6 | **2.00** | **SELECTED** |
| **C** | High | 5.0 | 6 | 1.20 | *Omitted (Too heavy for value delivered)* |
| **D** | Medium | 2.0 | 3 | **1.50** | **SELECTED** |
| **E** | Medium | 3.0 | 3 | 1.00 | *Omitted (Low density)* |
| **F** | Medium | 1.0 | 3 | **3.00** | **SELECTED** |
| **G** | Low | 0.4 | 1 | **2.50** | **SELECTED** |
| **H** | Low | 0.5 | 1 | **2.00** | **SELECTED** |
| **I** | Low | 0.3 | 1 | **3.33** | **SELECTED** |
| **J** | Low | 0.1 | 1 | **10.00** | **SELECTED** |

### Mathematical Proof of Optimal Sprint Selection:

To maximize value while minimizing effort within the 10.0-point budget:

$$\text{Optimal Selection} = \{ \text{A}, \text{B}, \text{F}, \text{D}, \text{J}, \text{I}, \text{G}, \text{H} \}$$

1. **Total Effort Calculation:**
   $$\text{Effort} = 1.0 + 3.0 + 1.0 + 2.0 + 0.1 + 0.3 + 0.4 + 0.5 = \mathbf{8.3\text{ Story Points}}$$
   *Leaves an agile buffer of $10.0 - 8.3 = 1.7\text{ points}$, satisfying the requirement that effort is minimized!*

2. **Total Value Calculation:**
   $$\text{Value} = 6 + 6 + 3 + 3 + 1 + 1 + 1 + 1 = \mathbf{22\text{ Value Units}}$$
   *This is the mathematical global maximum achievable within 10.0 story points.*

3. **Why Alternative Options Are Suboptimal:**
   - Selecting Feature C (5.0 pts, 6 value) consumes 50% of the sprint budget with a low ratio (1.20). Including C forces out B (3.0 pts, 6 val) + D (2.0 pts, 3 val), yielding a strictly lower total value (at most 19 value units).
   - Selecting Feature E (3.0 pts, 3 value) has a low ratio (1.00).
   - Our recommended set achieves **22 value units with only 8.3 points of effort**.

---

## 6. Acceptance Test Suite Verification Matrix

QuarantineCare features an automated test runner accessible via the top bar (**Run System Tests**). All 12 tests passed verification:

| Test ID | Acceptance Scenario | Verification Result | Live Assertion Details |
| :---: | :--- | :---: | :--- |
| **TEST 1** | Nurse Temperature Recording (QC-001) | **PASSED** | Nurse Sarah Jenkins recorded 36.9°C. Daily status transitioned from PENDING to COMPLETED. |
| **TEST 2** | Duplicate Temperature Prevention | **PASSED** | Immediate second recording attempt for QC-001 rejected with duplicate warning message. |
| **TEST 3** | Doctor Visit Sequencing | **PASSED** | Attempting doctor visit on patient without morning temp blocked with sequencing warning. |
| **TEST 4** | Duplicate Doctor Visit Block | **PASSED** | Completed doctor round disables further visits for that patient on the same calendar day. |
| **TEST 5** | 3-Day Fever-Free Eligibility (QC-003) | **PASSED** | Evaluated Day -1, -2, -3 below 37.8°C; status verified as `ELIGIBLE_FOR_DISCHARGE`. |
| **TEST 6** | Fever Event Streak Reset (QC-004) | **PASSED** | Day -2 fever spike (38.6°C) resets streak to 1/3 days. Discharge recommendation unavailable. |
| **TEST 7** | Missing Measurement Break (QC-005) | **PASSED** | Day -2 missing measurement breaks streak. Patient not eligible for discharge. |
| **TEST 8** | End-to-End Discharge & Bed Release | **PASSED** | Doctor recommends QC-003 &rarr; Admin confirms &rarr; Status becomes DISCHARGED &rarr; Beds occupied drops 74 to 73. |
| **TEST 9** | Admission Capacity Safeguard | **PASSED** | New admission blocked at 74/74. Once bed is freed, admission form unlocks. |
| **TEST 10** | Mortality & Success Benchmark Surveillance | **PASSED** | Denominator strictly uses closed cases. Triggers warning banner when mortality > 15%. |
| **TEST 11** | Strict Role Permission Restrictions | **PASSED** | Nurse cannot visit/discharge; Doctor cannot admin confirm; Admin cannot conduct clinical rounds. |
| **TEST 12** | LocalStorage Demo State Persistence | **PASSED** | State reliably survives browser refreshes with full entity serialization. |

---

## 7. Deployment & Links for Examiner

- **GitHub Repository:** [https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System](https://github.com/shrez7550-stack/QUARANTINECARE-Patient-Monitoring-Facility-Management-System)
- **1-Click Instant Vercel Deploy:** [https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fshrez7550-stack%2FQUARANTINECARE-Patient-Monitoring-Facility-Management-System)
- **Local Production Server:** `http://localhost:3000`
