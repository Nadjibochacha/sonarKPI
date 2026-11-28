export default async (req) => {
  const targetBase = req.headers.get("x-sonar-target") || "https://sonarcloud.io";
  const url = new URL(req.url);
  const apiPath = url.pathname.replace(
    /^\/(\.netlify\/functions\/sonar-proxy|sonar-api)/,
    "/api"
  );
  const targetUrl = `${targetBase.replace(/\/+$/, "")}${apiPath}${url.search}`;

  const headers = new Headers({ Accept: "application/json" });
  const auth = req.headers.get("authorization");
  if (auth) headers.set("authorization", auth);

  const upstream = await fetch(targetUrl, { method: "GET", headers });
  const body = await upstream.text();

  return new Response(body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") || "application/json",
      "access-control-allow-origin": "*",
    },
  });
};