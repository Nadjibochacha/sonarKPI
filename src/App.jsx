import { useMemo, useState } from "react";
import { DEFAULT_THRESHOLDS, runTriagePipeline } from "./utils/sonarTriage";
import ScanInput from "./components/ScanInput";
import KpiSummary from "./components/KpiSummary";
import TriageTable from "./components/TriageTable";
import "./App.css"
export default function App() {
  const [components, setComponents] = useState([]);
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);

  const triageResults = useMemo(
    () => runTriagePipeline(components, thresholds),
    [components, thresholds]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-8 px-4 sm:px-6 lg:px-8">
      <main className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              SonarKPI : SonarQube KPI Triage Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Tri Multicritère & Seuillage SonarQube
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Pilotage par KPI : Mode Pompier (Urgence) vs Mode Jardinier (Dette technique)
            </p>
          </div>

          {components.length > 0 && (
            <button
              type="button"
              onClick={() => setComponents([])}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition cursor-pointer"
            >
              Nouveau Scan / Réinitialiser
            </button>
          )}
        </header>

        <ScanInput
          onLoadComponents={(loaded) => setComponents(loaded)}
          onAppendComponent={(item) => setComponents((prev) => [...prev, item])}
        />

        {components.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
            <p className="text-base font-semibold text-slate-700">
              Aucune donnée chargée pour le moment
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Importez le fichier JSON de votre projet ou ajoutez un composant ci-dessus pour calculer les KPI.
            </p>
          </div>
        ) : (
          <>
            <KpiSummary
              kpis={triageResults.kpis}
              thresholds={thresholds}
              onThresholdChange={setThresholds}
            />
            <TriageTable results={triageResults} />
          </>
        )}
      </main>
    </div>
  );
}