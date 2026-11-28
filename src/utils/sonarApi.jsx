import { normalizeScanData } from "./sonarTriage";

/**
 * Fetches file-level metrics directly from a SonarQube server after a scan.
 */
export async function fetchFromSonarQube({
  serverUrl = "http://localhost:9002",
  projectKey,
  token,
  useProxy = true,
  
}) {
  
  const cleanKey = projectKey?.trim();
  if (!cleanKey) {
    throw new Error("Veuillez saisir la clé du projet SonarQube (Project Key).");
  }

  const baseUrl = useProxy
    ? "/sonar-api"
    : `${serverUrl.trim().replace(/\/+$/, "")}/api`;

  const headers = { Accept: "application/json" };
  if (token?.trim()) {
    headers.Authorization = `Basic ${btoa(`${token.trim()}:`)}`;
  }
  if (useProxy) {
    headers["X-Sonar-Target"] = serverUrl.trim().replace(/\/+$/, "");
  }
  if (token?.trim()) {
    headers.Authorization = `Basic ${btoa(`${token.trim()}:`)}`;
  }

  const allRawComponents = [];
  let page = 1;
  const pageSize = 500;
  let total = 0;
  let resolvedName = cleanKey;

  do {
    const params = new URLSearchParams({
      component: cleanKey,
      metricKeys: "vulnerabilities,bugs,complexity,coverage,code_smells",
      qualifiers: "FIL",
      ps: String(pageSize),
      p: String(page),
    });

    let response;
    try {
      response = await fetch(`${baseUrl}/measures/component_tree?${params.toString()}`, {
        method: "GET",
        headers,
      });
    } catch {
      throw new Error(
        "Impossible de joindre SonarQube. Vérifiez que le serveur est démarré et que le proxy Vite est actif."
      );
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error("Authentification refusée (401/403) : vérifiez votre token SonarQube.");
    }
    if (response.status === 404) {
      throw new Error(`Projet introuvable sur SonarQube : "${cleanKey}".`);
    }
    if (!response.ok) {
      throw new Error(`Erreur API SonarQube (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (data.baseComponent?.name) {
      resolvedName = data.baseComponent.name;
    }

    const batch = data.components ?? [];
    allRawComponents.push(...batch);
    total = data.paging?.total ?? batch.length;
    page += 1;
  } while (allRawComponents.length < total);

  if (allRawComponents.length === 0) {
    throw new Error(
      `Aucun fichier analysé trouvé pour le projet "${cleanKey}". Lancez d'abord un scan Maven/Gradle.`
    );
  }

  return {
    projectName: resolvedName,
    components: normalizeScanData(allRawComponents),
  };
}