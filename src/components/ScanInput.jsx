import { useState } from "react";
import { normalizeScanData } from "../utils/sonarTriage";

export default function ScanInput({ onLoadComponents, onAppendComponent }) {
  const [tab, setTab] = useState("file");
  const [jsonText, setJsonText] = useState("");
  const [error, setError] = useState("");
  const [manual, setManual] = useState({
    composant: "",
    vulnerabilites: 0,
    bugs_critiques: 0,
    complexite: 1,
    coverage: 0,
    code_smells: 0,
  });

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        onLoadComponents(normalizeScanData(parsed));
      } catch (err) {
        setError(err.message || "Impossible de lire le fichier JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePasteSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      const parsed = JSON.parse(jsonText);
      onLoadComponents(normalizeScanData(parsed));
      setJsonText("");
    } catch (err) {
      setError(err.message || "JSON invalide.");
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manual.composant.trim()) {
      setError("Veuillez saisir le nom du composant.");
      return;
    }
    setError("");
    onAppendComponent({
      id: `${manual.composant}-${Date.now()}`,
      composant: manual.composant.trim(),
      vulnerabilites: Number(manual.vulnerabilites),
      bugs_critiques: Number(manual.bugs_critiques),
      complexite: Number(manual.complexite),
      coverage: Number(manual.coverage),
      code_smells: Number(manual.code_smells),
    });
    setManual({
      composant: "",
      vulnerabilites: 0,
      bugs_critiques: 0,
      complexite: 1,
      coverage: 0,
      code_smells: 0,
    });
  };

  const tabClass = (key) =>
    `px-4 py-2 text-sm font-medium rounded-lg transition cursor-pointer ${
      tab === key
        ? "bg-indigo-600 text-white shadow-xs"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
    }`;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4 mb-5">
        <button type="button" className={tabClass("file")} onClick={() => setTab("file")}>
          1. Importer un fichier (.json)
        </button>
        <button type="button" className={tabClass("paste")} onClick={() => setTab("paste")}>
          2. Coller du JSON
        </button>
        <button type="button" className={tabClass("manual")} onClick={() => setTab("manual")}>
          3. Ajouter un composant
        </button>
      </div>

      {tab === "file" && (
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-indigo-500 hover:bg-indigo-50/40 transition cursor-pointer">
          <span className="text-sm font-semibold text-slate-700">
            Cliquez pour sélectionner le rapport JSON SonarQube de votre projet
          </span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      )}

      {tab === "paste" && (
        <form onSubmit={handlePasteSubmit} className="space-y-3">
          <textarea
            rows={5}
            className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            placeholder='[{"composant": "Board.java", "vulnerabilites": 0, "bugs_critiques": 1, "complexite": 12, "coverage": 65.0, "code_smells": 8}]'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
          >
            Analyser le JSON
          </button>
        </form>
      )}

      {tab === "manual" && (
        <form onSubmit={handleManualSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Composant</label>
            <input
              type="text"
              placeholder="ex: src/Board.java"
              value={manual.composant}
              onChange={(e) => setManual({ ...manual, composant: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Vulnérabilités</label>
            <input
              type="number"
              min="0"
              value={manual.vulnerabilites}
              onChange={(e) => setManual({ ...manual, vulnerabilites: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Bugs critiques</label>
            <input
              type="number"
              min="0"
              value={manual.bugs_critiques}
              onChange={(e) => setManual({ ...manual, bugs_critiques: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Complexité</label>
            <input
              type="number"
              min="0"
              value={manual.complexite}
              onChange={(e) => setManual({ ...manual, complexite: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Couverture (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={manual.coverage}
              onChange={(e) => setManual({ ...manual, coverage: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Code Smells</label>
            <input
              type="number"
              min="0"
              value={manual.code_smells}
              onChange={(e) => setManual({ ...manual, code_smells: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-6">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
            >
              Ajouter au scan
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}
    </section>
  );
}