import { useState } from "react";

const BADGE_STYLES = {
  urgent: "bg-rose-100 text-rose-800 border-rose-200",
  watch: "bg-amber-100 text-amber-800 border-amber-200",
  clean: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function TriageTable({ results }) {
  const [filter, setFilter] = useState("all");

  const rows = filter === "all" ? results.all : results[filter];

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rapport_triage_sonarqube.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filterBtnClass = (key) =>
    `px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
      filter === key
        ? "bg-slate-900 text-white"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
    }`;

  return (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={filterBtnClass("all")} onClick={() => setFilter("all")}>
            Tous ({results.kpis.total})
          </button>
          <button type="button" className={filterBtnClass("urgent")} onClick={() => setFilter("urgent")}>
            Urgence ({results.kpis.urgent.count})
          </button>
          <button type="button" className={filterBtnClass("watch")} onClick={() => setFilter("watch")}>
            À surveiller ({results.kpis.watch.count})
          </button>
          <button type="button" className={filterBtnClass("clean")} onClick={() => setFilter("clean")}>
            Clean ({results.kpis.clean.count})
          </button>
        </div>

        <button
          type="button"
          onClick={exportJson}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          Exporter JSON
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Composant</th>
              <th className="py-3 px-4">Catégorie</th>
              <th className="py-3 px-4 text-center">Séc.</th>
              <th className="py-3 px-4 text-center">Bugs</th>
              <th className="py-3 px-4 text-center">Comp.</th>
              <th className="py-3 px-4 text-center">Couv.</th>
              <th className="py-3 px-4 text-center">Smells</th>
              <th className="py-3 px-4">Matrice Refactoring</th>
              <th className="py-3 px-4">Diagnostic</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((item, idx) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition">
                <td className="py-3 px-4 font-mono text-xs text-slate-400">{idx + 1}</td>
                <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                  {item.composant}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span
                    className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                      BADGE_STYLES[item.category]
                    }`}
                  >
                    {item.categoryLabel}
                  </span>
                </td>
                <td className="py-3 px-4 text-center font-semibold">{item.vulnerabilites}</td>
                <td className="py-3 px-4 text-center font-semibold">{item.bugs_critiques}</td>
                <td className="py-3 px-4 text-center">{item.complexite}</td>
                <td className="py-3 px-4 text-center font-medium">{item.coverage}%</td>
                <td className="py-3 px-4 text-center">{item.code_smells}</td>
                <td className="py-3 px-4 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">{item.refactoring.zone}</span> :{" "}
                  {item.refactoring.rule}
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">{item.reasons.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}