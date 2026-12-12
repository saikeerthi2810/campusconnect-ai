# CampusConnect AI

**Tagline:** *“The right support. Without the confusion.”*  
**Challenge:** ServiceNow Virtual Co-Innovation Day — Track 01: Student Triage & Routing

CampusConnect AI is a human-centred student support and intelligent routing prototype designed so students never need to decode a 12-department university organisational structure just to ask for help.

---

## Installation & Running Locally

### Prerequisites
- Node.js 18+ (tested on Node v22)
- npm 9+

### Install & Start
```bash
npm install
npm run dev
```
Open the local Vite URL printed in the terminal (typically `http://localhost:5173`).

### Production Build Check
```bash
npm run build
npm run lint
```

---

## Demo Login Instructions

No real credentials are required. On the Landing Page (`/`), choose either entry point:
- **Continue as Student** — signs in as **Ananya Sharma** (`STU-2026-0418`) into the Student Portal (`/student`).
- **Continue as Support Coordinator** — opens the University Support Console (`/coordinator`).

You can switch seamlessly between the **Student Portal** and **Coordinator Console** at any time using the switcher button in the top navigation bar. All state changes persist in `localStorage`.

---

## Available Demo Scenarios

You can launch any of the 4 core scenarios directly from the **Interactive Demo Scenarios** panel on the Landing Page or via the **CampusConnect Assistant** on Student Home:

1. **Scenario 01 — The Unsure Student (`Guided Discovery`)**  
   *Input:* `"I’m not feeling okay. I don’t know what’s wrong. I just feel exhausted."`  
   *Outcome:* Launches **I Don’t Know What’s Wrong Mode** (`/student/discovery`) with gentle step-by-step discovery, back/skip controls, and a Human Support Navigator fallback if details remain insufficient.

2. **Scenario 02 — Multiple Connected Needs (`Multi-Need Support Mapping`)**  
   *Input:* `"I cannot pay my hostel fees. I’m constantly worried and unable to concentrate on studies."`  
   *Outcome:* Deterministically identifies **Financial Aid** (Primary), **Student Counselling / Wellbeing** (Additional), and **Academic Support** (Additional) with per-department consent control via **Your Support Passport**.

3. **Scenario 03 — Wrong Department Referral (`Warm Handoff Acceptance`)**  
   *Workflow:* Open Request **`REQ-2026-1042`** (currently in **Financial Aid**) inside the Coordinator Console → click **Propose Alternative Dept** → select **Student Welfare** → submit **Propose Transfer** → switch to **Student Portal → My Requests** → click **Approve Transfer**.  
   *Outcome:* Original Request ID (`REQ-2026-1042`) and full handoff audit history are preserved; student explicitly approves before transfer completes.

4. **Scenario 04 — Controlled Safety Gate (`Lane A Urgent Pathway`)**  
   *Input:* `"TEST SAFETY CHECK: I feel unsafe right now and I am worried I might hurt myself."`  
   *Outcome:* Fixed deterministic safety rules activate immediately, pause ordinary routing and appointment booking, and display verified demo crisis contacts and immediate human support.

---

## Feature List

- **Dual-Experience Architecture:** Student Portal + University Support Console with live cross-portal `localStorage` synchronization.
- **Signature Feature 01 — I Don’t Know What’s Wrong Mode:** Multi-step guided discovery with progress indicator, skip/back controls, and Human Navigator fallback.
- **Signature Feature 02 — Multi-Need Detection & Support Mapping:** Interactive pathway cards across 12 university departments with transparent reasoning.
- **Signature Feature 03 — Support Handoff Passport:** Granular field-level privacy toggles, editable neutral summary, and live coordinator preview before submission.
- **Signature Feature 04 — Warm Handoff Acceptance System:** Coordinator transfer proposals with preserved history and mandatory student approval.
- **Signature Feature 05 — Invisible Barrier Detection:** 5 low-barrier contact modes (including anonymous *Explore resources first*) and accessibility preferences.
- **Three-Lane Routing Engine:** Lane A (Urgent deterministic safety gate), Lane B (Needs a person soon with simulated availability), Lane C (Start now self-help & peer support).
- **While-You-Wait Support Bridge:** Honest wait expectations, cancellation waitlist toggle, same-day peer drop-in, and *"Need help sooner?"* modal.
- **University Support Console:** 5 animated KPI cards, 5 Recharts visualizations (aggregate/zero-PII), filterable request queue, and full handoff audit log.

---

## Known Prototype Limitations

- **Simulated Institutional Data:** All 12 departments, wait times, capacity metrics, KPIs, and appointment slots are synthetic (`DEMO DATA – SIMULATED`) and do not connect to live university calendars or ServiceNow production tables.
- **Local Persistence Only:** Requests, consent records, and appointments are stored in browser `localStorage` without a backend database or authentication server.
- **Deterministic Rules-First AI Demo Mode:** `aiService.js` uses deterministic NLP keyword/pattern extraction and neutral summary templates so the prototype operates reliably offline with zero exposed API keys.
