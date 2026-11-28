import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const SEVERITY_COLORS = {
  bloquant: { fill: [254, 226, 226], text: [153, 27, 27] }, // Rose
  critique: { fill: [255, 237, 213], text: [154, 52, 18] }, // Orange
  majeur: { fill: [254, 243, 199], text: [146, 64, 14] },   // Amber
  mineur: { fill: [209, 250, 229], text: [6, 95, 70] },     // Emerald
};

export function exportCriticalityMatrixPdf({ projectName, kpis, thresholds, matrixRows }) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const now = new Date().toLocaleString("fr-FR");

  // Header Banner
  doc.setFillColor(30, 41, 59); // slate-800
  doc.rect(0, 0, 297, 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.text("Matrice de Criticité (G × F × I) & Pilotage Maintenance MEL", 14, 11);

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Projet : ${projectName || "Projet Analysé"}   |   Généré le : ${now}   |   Seuils SonarWay : Complexité ≤ ${thresholds.maxComplexity}, Couverture ≥ ${thresholds.minCoverage}%`,
    14,
    18.5
  );

  // KPI Summary Strip
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(
    `Synthèse KPI (${kpis.total} composants) :   ` +
      `À refactorer d'urgence : ${kpis.urgent.count} (${kpis.urgent.percent}%)   |   ` +
      `À surveiller : ${kpis.watch.count} (${kpis.watch.percent}%)   |   ` +
      `Clean : ${kpis.clean.count} (${kpis.clean.percent}%)`,
    14,
    32
  );

  // Table Rows
  const body = matrixRows.map((row, index) => [
    index + 1,
    row.composant,
    `S:${row.vulnerabilites} | B:${row.bugs_critiques} | C:${row.complexite} | Cov:${row.coverage}%`,
    row.g,
    row.f,
    row.i,
    `${row.score} / 64`,
    row.level,
    row.mode,
    row.action,
  ]);

  autoTable(doc, {
    startY: 37,
    head: [[
      "#",
      "Composant",
      "Métriques SonarQube",
      "G",
      "F",
      "I",
      "Score",
      "Criticité",
      "Mode MEL",
      "Action Recommandée",
    ]],
    body,
    styles: {
      fontSize: 8.5,
      cellPadding: 2.5,
      valign: "middle",
    },
    headStyles: {
      fillColor: [79, 70, 229], // indigo-600
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 9 },
      1: { fontStyle: "bold", cellWidth: 58 },
      2: { cellWidth: 42 },
      3: { halign: "center", cellWidth: 10 },
      4: { halign: "center", cellWidth: 10 },
      5: { halign: "center", cellWidth: 10 },
      6: { halign: "center", fontStyle: "bold", cellWidth: 18 },
      7: { halign: "center", fontStyle: "bold", cellWidth: 22 },
      8: { cellWidth: 40 },
      9: { cellWidth: "auto" },
    },
    didParseCell(data) {
      if (data.section === "body" && (data.column.index === 6 || data.column.index === 7)) {
        const rowMeta = matrixRows[data.row.index];
        const palette = SEVERITY_COLORS[rowMeta?.severityKey];
        if (palette) {
          data.cell.styles.fillColor = palette.fill;
          data.cell.styles.textColor = palette.text;
        }
      }
    },
    didDrawPage(data) {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "Formule MEL : Criticité C = Gravité (G) × Fréquence (F) × Impact (I)  |  ≥36 Bloquant · 16–35 Critique · 6–15 Majeur · <6 Mineur",
        14,
        doc.internal.pageSize.getHeight() - 8
      );
      doc.text(
        `Page ${data.pageNumber} / ${pageCount}`,
        doc.internal.pageSize.getWidth() - 28,
        doc.internal.pageSize.getHeight() - 8
      );
    },
  });

  const safeSlug = (projectName || "projet").replace(/[^a-z0-9_-]/gi, "_").toLowerCase();
  doc.save(`matrice_criticite_${safeSlug}.pdf`);
}