export const DEFAULT_THRESHOLDS = {
  maxComplexity: 10,
  minCoverage: 80.0,
};

/**
 * Normalizes either standard TP 1.3 JSON arrays or raw SonarQube API component_tree dumps.
 */
export function normalizeScanData(input) {
  const list = Array.isArray(input) ? input : input?.components;
  if (!Array.isArray(list)) {
    throw new Error("Format JSON invalide : un tableau de composants est attendu.");
  }

  return list.map((item, idx) => {
    if (Array.isArray(item.measures)) {
      const m = Object.fromEntries(
        item.measures.map((entry) => [entry.metric, Number(entry.value ?? 0)])
      );
      return {
        id: `${item.path || item.name || "comp"}-${idx}`,
        composant: item.path || item.name || `Composant_${idx + 1}`,
        vulnerabilites: Math.trunc(m.vulnerabilities ?? 0),
        bugs_critiques: Math.trunc(m.bugs ?? 0),
        complexite: Math.trunc(m.complexity ?? 0),
        coverage: Number((m.coverage ?? 0).toFixed(1)),
        code_smells: Math.trunc(m.code_smells ?? 0),
      };
    }

    return {
      id: `${item.composant || "comp"}-${idx}`,
      composant: String(item.composant ?? `Composant_${idx + 1}`),
      vulnerabilites: Number(item.vulnerabilites ?? 0),
      bugs_critiques: Number(item.bugs_critiques ?? 0),
      complexite: Number(item.complexite ?? 0),
      coverage: Number(item.coverage ?? 0),
      code_smells: Number(item.code_smells ?? 0),
    };
  });
}

/**
 * Multi-criteria comparator (Sonar Priorities Compass):
 * Sécurité (desc) -> Fiabilité (desc) -> Complexité (desc) -> Couverture (asc) -> Code Smells (desc)
 */
export function priorityComparator(a, b) {
  if (b.vulnerabilites !== a.vulnerabilites) return b.vulnerabilites - a.vulnerabilites;
  if (b.bugs_critiques !== a.bugs_critiques) return b.bugs_critiques - a.bugs_critiques;
  if (b.complexite !== a.complexite) return b.complexite - a.complexite;
  if (a.coverage !== b.coverage) return a.coverage - b.coverage;
  return b.code_smells - a.code_smells;
}

/**
 * Maps coverage rate to the MEL Refactoring Regulation Matrix zone.
 */
export function getRefactoringZone(coverage) {
  if (coverage <= 0) {
    return { zone: "Zone 1 (0%)", rule: "Interdit de toucher (Code aveugle)" };
  }
  if (coverage < 100) {
    return { zone: "Zone 2 (Partielle)", rule: "Refactoring strictement ciblé" };
  }
  return { zone: "Zone 3 (100%)", rule: "Refactoring massif autorisé" };
}

/**
 * Applies SonarWay reference thresholds to classify a single component.
 */
export function classifyComponent(comp, thresholds = DEFAULT_THRESHOLDS) {
  const reasons = [];

  if (comp.vulnerabilites > 0) reasons.push(`Vulnérabilités=${comp.vulnerabilites} (>0)`);
  if (comp.bugs_critiques > 0) reasons.push(`Bugs critiques=${comp.bugs_critiques} (>0)`);

  if (comp.vulnerabilites > 0 || comp.bugs_critiques > 0) {
    return {
      ...comp,
      category: "urgent",
      categoryLabel: "À refactorer d'urgence",
      mode: "Mode Pompier / Risque critique",
      reasons,
      refactoring: getRefactoringZone(comp.coverage),
    };
  }

  if (comp.complexite > thresholds.maxComplexity) {
    reasons.push(`Complexité=${comp.complexite} (>${thresholds.maxComplexity})`);
  }
  if (comp.coverage < thresholds.minCoverage) {
    reasons.push(`Couverture=${comp.coverage}% (<${thresholds.minCoverage}%)`);
  }

  if (comp.complexite > thresholds.maxComplexity || comp.coverage < thresholds.minCoverage) {
    return {
      ...comp,
      category: "watch",
      categoryLabel: "À surveiller",
      mode: "Mode Jardinier / Dette modérée",
      reasons,
      refactoring: getRefactoringZone(comp.coverage),
    };
  }

  return {
    ...comp,
    category: "clean",
    categoryLabel: "Clean",
    mode: "Conforme SonarWay",
    reasons: ["Conforme aux seuils de référence"],
    refactoring: getRefactoringZone(comp.coverage),
  };
}

/**
 * Full triage pipeline: sorts, classifies, and computes KPI metrics.
 */
export function runTriagePipeline(rawComponents, thresholds = DEFAULT_THRESHOLDS) {
  const sorted = [...rawComponents].sort(priorityComparator);
  const classified = sorted.map((comp) => classifyComponent(comp, thresholds));

  const urgent = classified.filter((c) => c.category === "urgent");
  const watch = classified.filter((c) => c.category === "watch");
  const clean = classified.filter((c) => c.category === "clean");
  const total = classified.length;

  const pct = (count) => (total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0);

  return {
    all: classified,
    urgent,
    watch,
    clean,
    kpis: {
      total,
      urgent: { count: urgent.length, percent: pct(urgent.length) },
      watch: { count: watch.length, percent: pct(watch.length) },
      clean: { count: clean.length, percent: pct(clean.length) },
    },
  };
}

/**
 * Computes default G, F, I scores (1..4) from SonarQube static metrics.
 */
export function estimateDefaultGFI(comp, thresholds = DEFAULT_THRESHOLDS) {
  // G (Gravité): Security & Reliability severity
  let g = 1;
  if (comp.vulnerabilites > 0 || comp.bugs_critiques >= 3) g = 4;
  else if (comp.bugs_critiques > 0) g = 3;
  else if (comp.complexite > thresholds.maxComplexity || comp.coverage < thresholds.minCoverage) g = 2;

  // F (Fréquence): Cyclomatic complexity & smell density
  let f = 1;
  if (comp.complexite > 20 || comp.code_smells > 20) f = 4;
  else if (comp.complexite > 10 || comp.code_smells > 10) f = 3;
  else if (comp.complexite > 5 || comp.code_smells > 5) f = 2;

  // I (Impact): Blast radius & missing test coverage safety net
  let i = 1;
  if (comp.vulnerabilites > 0 || comp.coverage <= 0) i = 4;
  else if (comp.coverage < 50) i = 3;
  else if (comp.coverage < thresholds.minCoverage) i = 2;

  return { g, f, i };
}

/**
 * Evaluates C = G × F × I and maps it to MEL Strategy Guide decisions.
 */
export function evaluateCriticality(g, f, i) {
  const score = g * f * i;

  if (score >= 36) {
    return {
      score,
      level: "Bloquant",
      severityKey: "bloquant",
      mode: "Mode Urgence (Pompier)",
      action: "Hotfix immédiat + Sanity Test → TNR",
    };
  }
  if (score >= 16) {
    return {
      score,
      level: "Critique",
      severityKey: "critique",
      mode: "Mode Jardinier Prioritaire",
      action: "Étendre la couverture avant refactoring ciblé",
    };
  }
  if (score >= 6) {
    return {
      score,
      level: "Majeur",
      severityKey: "majeur",
      mode: "Mode Jardinier Standard",
      action: "Nettoyage planifié (Quick wins)",
    };
  }
  return {
    score,
    level: "Mineur",
    severityKey: "mineur",
    mode: "Surveillance Continue",
    action: "Clean as You Code",
  };
}