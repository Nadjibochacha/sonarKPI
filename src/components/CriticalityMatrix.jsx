import { useEffect, useMemo, useState } from "react";
import { estimateDefaultGFI, evaluateCriticality } from "../utils/sonarTriage";
import { exportCriticalityMatrixPdf } from "../utils/pdfExport";

const SEVERITY_STYLES = {
  bloquant: "bg-rose-100 text-rose-800 border-rose-200",
  critique: "bg-orange-100 text-orange-800 border-orange-200",
  majeur: "bg-amber-100 text-amber-800 border-amber-200",
  mineur: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function CriticalityMatrix({ components, kpis, thresholds, projectName }) {
  const [overrides, setOverrides] = useState({});

  // Reset manual overrides when a fresh dataset is loaded
  useEffect(() => {
    setOverrides({});
  }, [components]);

  const matrixRows = useMemo(() => {
    return components
      .map((comp) => {
        const defaults = estimateDefaultGFI(comp, thresholds);
        const current = overrides[comp.id] ?? defaults;
        const evaluation = evaluateCriticality(current.g, current.f, current.i);

        return {
          ...comp,
          g: current.g,
          f: current.f,
          i: current.i,
          ...evaluation,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [components, thresholds, overrides]);

  const updateFactor = (id, defaults, field, value) => {
    const num = Number(value);
    setOverrides((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? defaults),
        [field]: num,
      },
    }));
  };

  const handleDownloadPdf = () => {
    exportCriticalityMatrixPdf({
      projectName,
      kpis,
      thresholds,
      matrixRows,
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-200 bg-slate-50/60">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Matrice de Criticité (C = G × F × I)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calcul automatique depuis les métriques SonarQube (ajustable manuellement de 1 à 4 avant export PDF)
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition cursor-pointer"
        >
          Télécharger la Matrice (PDF)
        </button>
      </div>

      <div className="flex flex-wrap gap-3 px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
        <span>
          <strong className="text-rose-700">C ≥ 36 :</strong> Bloquant (Mode Urgence)
        </span>
        <span>•</span>
        <span>
          <strong className="text-orange-700">16 ≤ C &lt; 36 :</strong> Critique (Mode Jardinier Prioritaire)
        </span>
        <span>•</span>
        <span>
          <strong className="text-amber-700">6 ≤ C &lt; 16 :</strong> Majeur (Quick wins)
        </span>
        <span>•</span>
        <span>
          <strong className="text-emerald-700">C &lt; 6 :</strong> Mineur (Clean as You Code)
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Composant</th>
              <th className="py-3 px-4 text-center" title="Gravité (1 à 4)">
                Gravité (G)
              </th>
              <th className="py-3 px-4 text-center" title="Fréquence (1 à 4)">
                Fréquence (F)
              </th>
              <th className="py-3 px-4 text-center" title="Impact (1 à 4)">
                Impact (I)
              </th>
              <th className="py-3 px-4 text-center">Score (G×F×I)</th>
              <th className="py-3 px-4">Criticité</th>
              <th className="py-3 px-4">Mode MEL</th>
              <th className="py-3 px-4">Action Prescrite</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {matrixRows.map((row, idx) => {
              const defaults = estimateDefaultGFI(row, thresholds);
              return (
                <tr key={row.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                    {row.composant}
                  </td>

                  {["g", "f", "i"].map((field) => (
                    <td key={field} className="py-3 px-3 text-center">
                      <select
                        value={row[field]}
                        onChange={(e) => updateFactor(row.id, defaults, field, e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                      </select>
                    </td>
                  ))}

                  <td className="py-3 px-4 text-center font-extrabold text-slate-900">
                    {row.score} <span className="text-xs font-normal text-slate-400">/ 64</span>
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                        SEVERITY_STYLES[row.severityKey]
                      }`}
                    >
                      {row.level}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-xs font-medium text-slate-700">{row.mode}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{row.action}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}