import { calculateBillFromKwh, estimateFromAppliances } from "./src/calculator.js";
import { TARIFF_RATES, DEFAULT_APPLIANCES } from "./src/tariffs.js";

export function handleInit() {
  return Response.json({
    tariffs: TARIFF_RATES,
    defaultAppliances: DEFAULT_APPLIANCES,
  });
}

export async function handleCalculateKwh(req) {
  try {
    const body = await req.json();
    const result = calculateBillFromKwh(
      Number(body.kwh),
      body.tariffKey,
      Number(body.ppjPercent ?? 3)
    );
    return Response.json({ success: true, data: result });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function handleEstimateAppliances(req) {
  try {
    const body = await req.json();
    const result = estimateFromAppliances(
      body.appliances,
      body.tariffKey,
      Number(body.ppjPercent ?? 3)
    );
    return Response.json({ success: true, data: result });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function handleRequest(req) {
  const { pathname } = new URL(req.url);

  if (pathname === "/api/init" && req.method === "GET") {
    return handleInit();
  }
  if (pathname === "/api/calculate-kwh" && req.method === "POST") {
    return handleCalculateKwh(req);
  }
  if (pathname === "/api/estimate-appliances" && req.method === "POST") {
    return handleEstimateAppliances(req);
  }
  if (pathname === "/" || pathname === "/index.html") {
    return new Response(Bun.file("./public/index.html"), {
      headers: { "Content-Type": "text/html" },
    });
  }

  return new Response("Not Found", { status: 404 });
}

export function createServer(port = process.env.PORT || 3000) {
  return Bun.serve({ port, fetch: handleRequest });
}

if (import.meta.main) {
  const server = createServer();
  console.log(`⚡ VoltCalc Pro berjalan di http://localhost:${server.port}`);
}