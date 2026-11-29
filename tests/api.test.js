import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { createServer } from "../server.js";
import { GET as vercelInit } from "../api/init.js";
import { POST as vercelEstimate } from "../api/estimate-appliances.js";

let server;
let baseUrl;

beforeAll(() => {
  server = createServer(0); // Port acak agar tidak bentrok di runner CI
  baseUrl = `http://localhost:${server.port}`;
});

afterAll(() => {
  server.stop(true);
});

describe("Integration Test - API Endpoints", () => {
  test("Vercel GET /api/init returns initialization data", async () => {
    const response = await vercelInit();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.tariffs).toBeDefined();
  });

  test("Vercel POST /api/estimate-appliances returns a calculation", async () => {
    const request = new Request("https://example.test/api/estimate-appliances", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tariffKey: "R1_1300",
        appliances: [{ name: "PC", watt: 450, hoursPerDay: 4, qty: 1, daysPerMonth: 30 }],
      }),
    });
    const response = await vercelEstimate(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data.summary.kwh).toBe(54);
  });

  test("POST /api/estimate-appliances mengembalikan status 200 dan breakdown valid", async () => {
    const response = await fetch(`${baseUrl}/api/estimate-appliances`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tariffKey: "R1_1300",
        ppjPercent: 3,
        appliances: [
          { name: "PC Gaming", watt: 450, hoursPerDay: 4, qty: 1, daysPerMonth: 30 },
        ],
      }),
    });

    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.summary.kwh).toBe(54);
  });

  test("POST /api/estimate-appliances mengembalikan status 400 jika data negatif", async () => {
    const response = await fetch(`${baseUrl}/api/estimate-appliances`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tariffKey: "R1_1300",
        appliances: [{ name: "Error Device", watt: -100, hoursPerDay: 5, qty: 1 }],
      }),
    });

    expect(response.status).toBe(400);
  });
});