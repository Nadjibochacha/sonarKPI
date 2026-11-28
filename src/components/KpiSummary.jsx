export default function KpiSummary({ kpis, thresholds, onThresholdChange }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-sm font-semibold text-slate-700">
          Seuils de référence SonarWay
        </span>

        <div className="flex flex-wrap items-center gap-5 text-sm">
          <label className="flex items-center gap-2 text-slate-600">
            <span>Complexité Max :</span>
            <input
              type="number"
              min="1"
              value={thresholds.maxComplexity}
              onChange={(e) =>
                onThresholdChange({ ...thresholds, maxComplexity: Number(e.target.value) })
              }
              className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-center font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 text-slate-600">
            <span>Couverture Min (%) :</span>
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={thresholds.minCoverage}
              onChange={(e) =>
                onThresholdChange({ ...thresholds, minCoverage: Number(e.target.value) })
              }
              className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-center font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-rose-800">
              À refactorer d'urgence
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">
              Mode Pompier
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-rose-900">
            {kpis.urgent.count}{" "}
            <span className="text-base font-medium text-rose-700">
              / {kpis.total} ({kpis.urgent.percent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-rose-700">
            Vulnérabilités &gt; 0 ou Bugs critiques &gt; 0
          </p>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-amber-800">
              À surveiller
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
              Mode Jardinier
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-amber-900">
            {kpis.watch.count}{" "}
            <span className="text-base font-medium text-amber-700">
              / {kpis.total} ({kpis.watch.percent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Complexité &gt; {thresholds.maxComplexity} ou Couverture &lt; {thresholds.minCoverage}%
          </p>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800">
              Clean
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
              SonarWay OK
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-emerald-900">
            {kpis.clean.count}{" "}
            <span className="text-base font-medium text-emerald-700">
              / {kpis.total} ({kpis.clean.percent}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            Conforme aux seuils de qualité SonarWay
          </p>
        </div>
      </div>
    </section>
  );
}