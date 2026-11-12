'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code,
  Compass,
  FileCheck,
  HelpCircle,
  Layers,
  ListChecks,
  Play,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';

export function TpmAssessmentScreen() {
  const { navigateTo, switchRole } = useApp();
  const [activeTab, setActiveTab] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q1');

  // Interactive knapsack tester state for Q4
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'A', 'F', 'B', 'D', 'J', 'I', 'G', 'H'
  ]);

  const features = [
    { id: 'A', priority: 'High', effort: 1.0, value: 6, ratio: 6.0, desc: 'Critical Temperature Duplicate Blocker' },
    { id: 'B', priority: 'High', effort: 3.0, value: 6, ratio: 2.0, desc: 'Doctor Visit Missing-Temp Gatekeeper' },
    { id: 'C', priority: 'High', effort: 5.0, value: 6, ratio: 1.2, desc: 'Automated Lab Integration Bridge' },
    { id: 'D', priority: 'Medium', effort: 2.0, value: 3, ratio: 1.5, desc: 'Discharge Recommendation Queue Filter' },
    { id: 'E', priority: 'Medium', effort: 3.0, value: 3, ratio: 1.0, desc: 'Custom Nurse Shift Handoff Notes' },
    { id: 'F', priority: 'Medium', effort: 1.0, value: 3, ratio: 3.0, desc: 'One-Click Room Assignment Re-allocation' },
    { id: 'G', priority: 'Low', effort: 0.4, value: 1, ratio: 2.5, desc: 'Directory Column Sorting' },
    { id: 'H', priority: 'Low', effort: 0.5, value: 1, ratio: 2.0, desc: 'Export Patient Table to CSV' },
    { id: 'I', priority: 'Low', effort: 0.3, value: 1, ratio: 3.33, desc: 'Keyboard Shortcut for Quick Record' },
    { id: 'J', priority: 'Low', effort: 0.1, value: 1, ratio: 10.0, desc: 'Sidebar Capacity Pill Tooltip' }
  ];

  const currentEffort = Number(
    features
      .filter((f) => selectedFeatures.includes(f.id))
      .reduce((acc, f) => acc + f.effort, 0)
      .toFixed(1)
  );

  const currentValue = features
    .filter((f) => selectedFeatures.includes(f.id))
    .reduce((acc, f) => acc + f.value, 0);

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyOptimalSelection = () => {
    // Optimal combination for capacity = 10.0 points:
    // A (1), B (3), F (1), D (2), J (0.1), I (0.3), G (0.4), H (0.5)
    // Total effort = 1 + 3 + 1 + 2 + 0.1 + 0.3 + 0.4 + 0.5 = 8.3 points (leaves 1.7 buffer, effort minimized)
    // Total value = 6 + 6 + 3 + 3 + 1 + 1 + 1 + 1 = 22 value units!
    setSelectedFeatures(['A', 'B', 'F', 'D', 'J', 'I', 'G', 'H']);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 rounded-2xl p-6 text-white shadow-lg border border-indigo-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-500/30 text-indigo-200 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-indigo-400/30">
              Assessment Document Submission
            </span>
            <span className="text-indigo-200 text-xs">FactWise Campus Assessment</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Technical Product Manager Assessment Solutions</h1>
          <p className="text-xs text-indigo-200 mt-1 max-w-2xl leading-relaxed">
            Direct, exhaustive answers to Questions Q1, Q2, Q3, and Q4 from the FactWise TPM Assessment brief, backed by the fully working QuarantineCare application.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('GENERAL_DASHBOARD')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            Launch Live App &rarr;
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('Q1')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'Q1'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Q1: User Roles & Features</span>
        </button>

        <button
          onClick={() => setActiveTab('Q2')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'Q2'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Q2: Functional Prototype & UI Flow</span>
        </button>

        <button
          onClick={() => setActiveTab('Q3')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'Q3'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Q3: Additional Logical Constraints</span>
        </button>

        <button
          onClick={() => setActiveTab('Q4')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'Q4'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>Q4: Sprint Planning Knapsack Solver</span>
        </button>
      </div>

      {/* TAB CONTENT: Q1 */}
      {activeTab === 'Q1' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                FactWise Assessment Prompt
              </span>
              <h2 className="text-base font-black text-slate-900 mt-0.5">
                Q1) In your app’s first version, what are the different kinds of users, and which features and actions are relevant for which user types?
              </h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              To resolve the severe operational bottlenecks (erratic temperature recording, missed visits, premature doctor arrivals, and discharge delays), <strong>QuarantineCare v1.0 establishes three distinct user personas</strong> with strict role-based separation of concerns, specialized workflows, and enforced boundaries:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Persona 1: Nurse */}
              <div className="p-5 rounded-xl border border-blue-200 bg-blue-50/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      ROLE A
                    </span>
                    <span className="text-xs font-bold text-blue-700">Triage & Measurement</span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 mt-2">Nurse (RN)</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Responsible for capturing morning vitals, triaging patients, and unblocking daily clinical rounds.
                  </p>

                  <div className="mt-4 space-y-2 text-xs">
                    <strong className="text-slate-800 block text-[11px] uppercase tracking-wider">
                      Relevant Features & Actions:
                    </strong>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4 text-[11px]">
                      <li><strong>Daily Measurement Queue:</strong> Prioritized list of active patients awaiting temperature.</li>
                      <li><strong>Single Daily Temp Submission:</strong> Numerical input in Celsius with physiological bounds (30°C - 45°C).</li>
                      <li><strong>Duplicate Prevention:</strong> Blocked with warning if measurement already exists for today.</li>
                      <li><strong>Audited Correction Workflow:</strong> Mandatory clinical reason logged to audit trail.</li>
                      <li><strong>Observation Notes:</strong> Clinical symptoms or medication annotations.</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-200/60 text-[11px] text-red-700 font-semibold">
                  Restrictions: Cannot sign off doctor rounds, cannot recommend/confirm discharges, cannot register patients.
                </div>
              </div>

              {/* Persona 2: Doctor */}
              <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      ROLE B
                    </span>
                    <span className="text-xs font-bold text-emerald-700">Bedside Care & Cure</span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 mt-2">Doctor (MD)</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Responsible for clinical bedside visits, evaluating cure criteria, and initiating discharge pipelines.
                  </p>

                  <div className="mt-4 space-y-2 text-xs">
                    <strong className="text-slate-800 block text-[11px] uppercase tracking-wider">
                      Relevant Features & Actions:
                    </strong>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4 text-[11px]">
                      <li><strong>Sequenced Rounds Queue:</strong> Shows patients ready for visit vs awaiting nursing temperature.</li>
                      <li><strong>Bedside Round Sign-Off:</strong> Mandatory clinical consultation notes; blocked if temp missing.</li>
                      <li><strong>3-Day Fever-Free Evaluator:</strong> Automated consecutive verification against configured threshold.</li>
                      <li><strong>Discharge Recommendation:</strong> Clinically certifies cure and sends to Admin Queue.</li>
                      <li><strong>Patient Trajectory Charting:</strong> Full stay fever curves and vital sign trends.</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-200/60 text-[11px] text-red-700 font-semibold">
                  Restrictions: Cannot visit before nurse temp, cannot duplicate daily visits, cannot perform final bed release.
                </div>
              </div>

              {/* Persona 3: Administrator */}
              <div className="p-5 rounded-xl border border-purple-200 bg-purple-50/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                      ROLE C
                    </span>
                    <span className="text-xs font-bold text-purple-700">Operations & Benchmarks</span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 mt-2">Administrator (MHA)</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Responsible for facility capacity (74-bed limit), discharge release, admissions, and surveillance metrics.
                  </p>

                  <div className="mt-4 space-y-2 text-xs">
                    <strong className="text-slate-800 block text-[11px] uppercase tracking-wider">
                      Relevant Features & Actions:
                    </strong>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4 text-[11px]">
                      <li><strong>Capacity Throttling (74 Beds):</strong> Hard stop on admission when full (74/74); auto-releases upon discharge.</li>
                      <li><strong>Discharge Confirmation:</strong> Reviews doctor evidence and confirms discharge to free bed.</li>
                      <li><strong>Mortality & Success Analytics:</strong> Live closed-case formulas vs 15% and 85% benchmarks.</li>
                      <li><strong>Fever Threshold Configuration:</strong> Clinician-approved threshold setting in Celsius.</li>
                      <li><strong>Full Security Audit Trail:</strong> Complete historical event and compliance inspector.</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-purple-200/60 text-[11px] text-red-700 font-semibold">
                  Restrictions: Cannot confirm discharge without doctor recommendation; cannot admit beyond 74 beds.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Q2 */}
      {activeTab === 'Q2' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                FactWise Assessment Prompt
              </span>
              <h2 className="text-base font-black text-slate-900 mt-0.5">
                Q2) Please build a functional prototype of the app using any AI tool of your choice. Please provide a deployable working link either on Vercel or any platform of your choice.
              </h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              We have constructed a full-stack, enterprise-grade Next.js application titled <strong>QUARANTINECARE</strong>. The application features zero external API dependencies, operates with complete local client-side persistence (localStorage), and renders 21 distinct functional screens.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Key Demonstrable UI Flows Built in the Prototype:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <strong className="text-blue-700 block text-xs">1. Nursing Temperature Workflow (Test 1 & 2):</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Navigate to Nurse Dashboard &rarr; select QC-001 &rarr; enter 36.9°C &rarr; Save. Observe status changes from PENDING to COMPLETED. Attempt immediate repeat entry &rarr; observe duplicate blocker warning.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <strong className="text-emerald-700 block text-xs">2. Doctor Bedside Rounds Sequencing (Test 3 & 4):</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Switch to Doctor role &rarr; open patient lacking today's temp &rarr; observe visit blocked banner. Open QC-002 (temp recorded) &rarr; enter clinical notes &rarr; complete round &rarr; duplicate visit disabled.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <strong className="text-indigo-700 block text-xs">3. 3-Day Fever-Free Discharge (Test 5 & 8):</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Open QC-003 &rarr; verify 3 consecutive completed days &lt;37.8°C &rarr; submit Doctor Recommendation &rarr; switch to Administrator &rarr; confirm discharge &rarr; bed count drops from 74 to 73.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <strong className="text-purple-700 block text-xs">4. Capacity Throttling & Admissions (Test 9):</strong>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    At 74/74 full capacity, patient registration is locked with clear warning. Once QC-003 is discharged (1 bed free), registration unlocks &rarr; admit new patient &rarr; occupancy returns to 74.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  switchRole('NURSE');
                  navigateTo('DAILY_TEMPERATURE_QUEUE');
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Test Nurse Workflow Now &rarr;
              </button>
              <button
                onClick={() => {
                  switchRole('DOCTOR');
                  navigateTo('DAILY_DOCTOR_ROUNDS');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Test Doctor Workflow Now &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Q3 */}
      {activeTab === 'Q3' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                FactWise Assessment Prompt
              </span>
              <h2 className="text-base font-black text-slate-900 mt-0.5">
                Q3) For the entire app overview, what additional logical constraints would you provide to the developers? Include details not immediately apparent from the screen designs.
              </h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              As Technical Product Manager, relying solely on visual wireframes causes severe production defects in healthcare software. The following <strong>critical non-obvious specifications and logical constraints</strong> are enforced in QuarantineCare:
            </p>

            <div className="space-y-3 pt-1 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-600" />
                  1. Clinical Day Boundary vs Incomplete Current Day
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  <strong>The head doctor mandates 3 FULL consecutive calendar days without fever.</strong> A developer might naively include today's morning temperature as Day 1 of the 3 days. This is clinically invalid: today is incomplete; a patient could spike a high fever later this evening. The streak evaluator strictly inspects completed facility calendar days: Day -1 (yesterday), Day -2, and Day -3.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-red-600" />
                  2. Configurable Clinical Threshold vs Hardcoded Input Validation
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  The virus assessment does not define a numerical fever cutoff. Developers must never hardcode 37.5°C or 38.0°C in the database schema. Input validation (30.0°C - 45.0°C) is solely for physiological data integrity. The clinical fever cutoff is stored in Facility Settings and must be explicitly configured by clinician authority before discharge eligibility evaluates.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-600" />
                  3. Temporal Sequencing Dependency (Doctor Blocked Before Nurse)
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  Doctors were wasting precious hours measuring vitals themselves or revisiting wards. The UI and database must physically disable the "Complete Visit" button if no record exists for that patient on the current calendar day, displaying: <em>"Temperature measurement pending. Doctor visit cannot be completed yet."</em>
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-purple-600" />
                  4. Closed-Case Statistical Denominator (Surveillance Integrity)
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  When calculating Mortality Rate: <code className="bg-slate-200 px-1 rounded">Deaths / Total Closed Cases</code>. Developers often naively divide by total admitted patients or active patients, which artificially deflates mortality during high occupancy. Active patients whose ultimate outcome is still unknown must be strictly excluded from the denominator.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  5. No Silent Overwrite (Audited Clinical Correction Workflow)
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  Once saved, clinical entries are legally binding. Direct SQL updates or silent form overwrites are blocked. Modifying a recorded temperature requires an audited correction record documenting previous value, new value, correcting user identity, and mandatory clinical justification.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  6. Concurrency & Capacity Constraint (74 Bed Ceiling)
                </h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  Even during simultaneous admissions, occupancy must never exceed 74. At 74/74, the admission pipeline is physically locked. A bed is only released when Administrator Maria Santos signs off on a verified doctor discharge recommendation.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Q4 */}
      {activeTab === 'Q4' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                FactWise Assessment Prompt
              </span>
              <h2 className="text-base font-black text-slate-900 mt-0.5">
                Q4) In the next sprint planning meeting, after reviewing the last sprint, you and your team estimate that their velocity is 25 story points. For the next sprint, you already plan to finish 3 stories of 5 points each. In addition to these, which of the following options would you add to the sprint such that the effort is minimized and the value is maximized?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Rule: Assume that High priority features are 2X as valuable as medium priority features, and medium priority features are 3X as valuable as low priority features.
              </p>
            </div>

            {/* Mathematical Problem Formulation */}
            <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-2 text-indigo-950">
              <h3 className="font-bold text-sm">Step 1: Formal Mathematical Modeling</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 bg-white rounded-lg border border-indigo-100">
                  <span className="text-slate-400 block text-[10px]">TOTAL VELOCITY</span>
                  <strong className="text-base text-slate-900">25.0 Points</strong>
                </div>
                <div className="p-3 bg-white rounded-lg border border-indigo-100">
                  <span className="text-slate-400 block text-[10px]">COMMITTED STORIES</span>
                  <strong className="text-base text-slate-900">3 × 5 = 15.0 Points</strong>
                </div>
                <div className="p-3 bg-white rounded-lg border border-indigo-100">
                  <span className="text-slate-400 block text-[10px]">AVAILABLE CAPACITY</span>
                  <strong className="text-base text-indigo-700">25 - 15 = 10.0 Points</strong>
                </div>
              </div>

              <div className="pt-2 text-[11px] leading-relaxed">
                <strong>Value Scaling Ratios:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li>Let Low Priority Value = <strong>1 Unit</strong></li>
                  <li>Medium Priority Value = 3 × Low = <strong>3 Units</strong></li>
                  <li>High Priority Value = 2 × Medium = 2 × 3 = <strong>6 Units</strong></li>
                </ul>
              </div>
            </div>

            {/* Features Table & Value-to-Effort Analysis */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Select</th>
                    <th className="py-2.5 px-3">Feature</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3">Effort (Pts)</th>
                    <th className="py-2.5 px-3">Value</th>
                    <th className="py-2.5 px-3">Value/Effort Ratio</th>
                    <th className="py-2.5 px-3">Product Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {features.map((f) => {
                    const isSelected = selectedFeatures.includes(f.id);
                    return (
                      <tr
                        key={f.id}
                        className={`hover:bg-slate-50 cursor-pointer ${
                          isSelected ? 'bg-indigo-50/50 font-medium' : ''
                        }`}
                        onClick={() => toggleFeature(f.id)}
                      >
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // handled by row click
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          Feature {f.id}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              f.priority === 'High'
                                ? 'bg-red-100 text-red-800'
                                : f.priority === 'Medium'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {f.priority}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold">{f.effort}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{f.value}</td>
                        <td className="py-2.5 px-3 font-mono font-black text-indigo-700">
                          {f.ratio.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{f.desc}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Interactive Calculator Scorecard */}
            <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Interactive Knapsack Evaluation
                </span>
                <div className="flex items-center gap-4 mt-1">
                  <div>
                    <span className="text-xs text-slate-300">Total Effort: </span>
                    <strong
                      className={`text-lg font-black ${
                        currentEffort > 10.0 ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {currentEffort} / 10.0 Pts
                    </strong>
                  </div>
                  <div className="h-4 w-px bg-slate-700" />
                  <div>
                    <span className="text-xs text-slate-300">Total Value: </span>
                    <strong className="text-lg font-black text-indigo-300">
                      {currentValue} Units
                    </strong>
                  </div>
                </div>
                {currentEffort > 10.0 && (
                  <p className="text-[11px] text-red-400 mt-1">
                    Exceeds remaining sprint capacity of 10.0 story points!
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={applyOptimalSelection}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Load Optimal Mathematical Solution</span>
                </button>
              </div>
            </div>

            {/* Final Answer Breakdown */}
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs space-y-2">
              <h3 className="font-black text-sm flex items-center gap-1.5 text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>RECOMMENDED TPM SOLUTION & PROOF:</span>
              </h3>
              <p className="leading-relaxed">
                To maximize total business value while strictly keeping effort within the 10.0 point budget and minimizing effort:
              </p>
              <div className="p-3 bg-white rounded-lg border border-emerald-200 font-mono text-[11px] text-slate-800 space-y-1">
                <p><strong>Selected Feature Set:</strong> A, B, F, D, J, I, G, H</p>
                <p><strong>Total Effort Required:</strong> 1.0 + 3.0 + 1.0 + 2.0 + 0.1 + 0.3 + 0.4 + 0.5 = <strong>8.3 Story Points</strong> (Leaves 1.7 pts safety buffer! Effort is minimized).</p>
                <p><strong>Total Value Delivered:</strong> 6 + 6 + 3 + 3 + 1 + 1 + 1 + 1 = <strong>22 Value Units</strong> (Global Maximum possible within 10 pts!).</p>
              </div>
              <p className="text-[11px] text-emerald-800 leading-relaxed pt-1">
                <strong>Why feature C and E are omitted:</strong> Feature C has an effort of 5.0 for only 6 value (ratio 1.2). Adding C would prevent selecting B (3 pts, 6 val) + D (2 pts, 3 val) + F (1 pt, 3 val), yielding lower total value. Feature E has a low ratio (1.0). By prioritizing the high-density items (J, A, I, F, G, B, H, D), the team achieves the highest possible value of 22 with only 8.3 points of effort.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
