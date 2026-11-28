# SonarQube KPI Triage Dashboard (TP 1.3 — MEL)

An interactive **React + Pure JavaScript** decision-support dashboard designed to automate the multi-criteria sorting, thresholding, and KPI classification of static code analysis reports exported from **SonarQube**.

Built for **TP 1.3 (*Automatisation du Tri et du Seuillage des Métriques de Code*)** in the **Maintenance et Évolution du Logiciel (MEL)** module (Master 2 ILSI, Université Abdelhamid Mehri Constantine 2).

---

## Key Features

- **Zero Preloaded Data (User-Driven Workflow):** Opens completely blank on every session so each developer or team can analyze their own project's scan results without residual sample data.
- **Flexible JSON Ingestion Hub:**
  - **File Upload (`.json`):** Drag-and-drop or browse local SonarQube metric exports.
  - **Raw JSON Paste:** Paste JSON payloads directly for instant client-side parsing.
  - **Manual Component Entry:** Add individual files or classes with custom metrics on the fly.
  - **Dual-Schema Compatibility:** Automatically normalizes both the **TP 1.3 standard JSON schema** and native **SonarQube Web API** (`/api/measures/component_tree`) exports.
- **Pure JavaScript Triage Engine (`sonarTriage.js`):** Decouples the multi-criteria sorting algorithm and SonarWay threshold rules from the React UI layer for clean maintainability and standalone testability.
- **Real-Time KPI Dashboard:** Computes component counts and percentages across three operational maintenance categories (*À refactorer d'urgence*, *À surveiller*, and *Clean*) with a stacked distribution bar.
- **Interactive SonarWay Threshold Tuning:** Dynamically adjust `Complexité Max` (default: `10`) and `Couverture Min` (default: `80.0%`) to simulate different quality gates.
- **Refactoring Regulation Matrix Mapping:** Automatically evaluates each component's test coverage rate as a *Refactoring Thermostat* (Zone 1: `0%` Blind Code, Zone 2: `1%–99%` Partial Coverage, Zone 3: `100%` Full Coverage).
- **Report Export:** Download prioritized triage results as structured **JSON** or **CSV** files for sprint planning and KPI reporting.

---

## Project Architecture

```text
src/
├── utils/
│   └── sonarTriage.js       # Pure JS engine: normalization, multi-criteria comparator, thresholds & KPIs
├── components/
│   ├── ScanInput.jsx        # JSON file uploader, raw JSON paste area, & manual component form
│   ├── KpiSummary.jsx       # KPI summary cards, distribution bar, & live threshold controls
│   └── TriageTable.jsx      # Prioritized results table, category filters, & JSON/CSV export
└── App.jsx                  # Root state coordinator (empty-by-default) & workspace reset
```

---

## Business Rules & Triage Logic

### 1. Multi-Criteria Sort Order (*Boussole des Priorités*)
Components are ranked from highest to lowest operational risk following the **Sonar Priorities Compass**:
1. **Security (`vulnerabilites`):** Descending (higher vulnerability count first)
2. **Reliability (`bugs_critiques`):** Descending (higher critical bug count first)
3. **Complexity (`complexite`):** Descending (higher cyclomatic complexity first)
4. **Coverage (`coverage`):** Ascending (lower test coverage represents higher regression risk)
5. **Maintainability (`code_smells`):** Descending (tie-breaker for technical debt)

### 2. SonarWay Reference Thresholds & Categories

| Category | Maintenance Mode | Trigger Condition (Default Thresholds) | Operational Action |
| :--- | :--- | :--- | :--- |
| **À refactorer d'urgence** | *Mode Pompier / Risque critique* | `vulnerabilites > 0` **OR** `bugs_critiques > 0` | Immediate targeted hotfix (`Sanity Test` $\rightarrow$ `TNR`). |
| **À surveiller** | *Mode Jardinier / Dette modérée* | No security/reliability blockers, **AND** (`complexite > 10` **OR** `coverage < 80.0%`) | Plan refactoring strictly within covered lines after `TNR` validation. |
| **Clean** | *Conforme au standard SonarWay* | `vulnerabilites == 0`, `bugs_critiques == 0`, `complexite <= 10`, `coverage >= 80.0%` | Maintain baseline under *Clean as You Code*. |

### 3. Refactoring Regulation Matrix (*Coverage Thermostat*)
- **Zone 1 (`0%` Coverage — Blind Code):** Structural refactoring is strictly prohibited; isolate business logic from UI and write tests first.
- **Zone 2 (`1%` to `99%` Coverage — Partial Coverage):** Strictly targeted refactoring allowed *only* inside lines covered by passing tests.
- **Zone 3 (`100%` Coverage — Maximum Safety Net):** Full architectural refactoring authorized while monitoring the pendulum effect.

---

## Input JSON Formats

### Option A: Standard TP 1.3 Format
```json
[
  {
    "composant": "src/main/java/project/Service.java",
    "vulnerabilites": 0,
    "bugs_critiques": 1,
    "complexite": 14,
    "coverage": 68.5,
    "code_smells": 9
  }
]
```

### Option B: Exporting Directly from a Local SonarQube Server
You can export file-level metrics from any project analyzed in SonarQube and upload the resulting `metrics.json` file directly into the dashboard:

```bash
curl -u YOUR_SONAR_TOKEN: \
  "http://localhost:9001/api/measures/component_tree?component=YOUR_PROJECT_KEY&metricKeys=vulnerabilities,bugs,complexity,coverage,code_smells&qualifiers=FIL" \
  -o metrics.json
```

---

## Getting Started

### Prerequisites
- **Node.js** ($\ge 18.x$) and **npm**

### Installation & Local Development
1. Clone or initialize the repository and install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL printed in your terminal (typically `http://localhost:5173`), upload or paste your project's SonarQube JSON file, and inspect the prioritized KPI dashboard.

---

## Authors & Academic Context

- **Students:** CHACHA Mohammed Nadjib & EL HADJMOUSSA Imad Eddine (Groupe 2)
- **Program:** Master 2 ILSI — Département TLSI, Université Abdelhamid Mehri Constantine 2
- **Module:** Maintenance et Évolution du Logiciel (MEL) — 2026–2027