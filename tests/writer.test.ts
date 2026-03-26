import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { computeResults, writeTopCtr, writeTopCpa } from "../src/writer.js";
import type { CampaignAccumulator, CampaignResult } from "../src/types.js";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

function makeAccumulators(): Map<string, CampaignAccumulator> {
  const map = new Map<string, CampaignAccumulator>();
  map.set("CMP001", { campaignId: "CMP001", totalImpressions: 26000, totalClicks: 640, totalSpend: 93.70, totalConversions: 27 });
  map.set("CMP002", { campaignId: "CMP002", totalImpressions: 16500, totalClicks: 270, totalSpend: 59.00, totalConversions: 9 });
  map.set("CMP003", { campaignId: "CMP003", totalImpressions: 11000, totalClicks: 140, totalSpend: 35.00, totalConversions: 0 });
  return map;
}

describe("computeResults", () => {
  it("computes CTR and CPA correctly", () => {
    const results = computeResults(makeAccumulators());

    const cmp001 = results.find((r) => r.campaignId === "CMP001")!;
    expect(cmp001.ctr).toBeCloseTo(0.0246, 4);
    expect(cmp001.cpa).toBeCloseTo(3.47, 2);

    const cmp003 = results.find((r) => r.campaignId === "CMP003")!;
    expect(cmp003.cpa).toBeNull();
  });
});

describe("writeTopCtr", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await mkdtemp(path.join(tmpdir(), "writer-test-"));
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true });
  });

  it("writes top campaigns sorted by CTR descending", async () => {
    const results = computeResults(makeAccumulators());
    const outPath = path.join(tmpDir, "top10_ctr.csv");
    await writeTopCtr(results, outPath, 10);

    const content = await readFile(outPath, "utf-8");
    const lines = content.trim().split("\n");

    expect(lines[0]).toBe("campaign_id,total_impressions,total_clicks,total_spend,total_conversions,CTR,CPA");
    // CMP001 has highest CTR (0.0246), then CMP002 (0.0164), then CMP003 (0.0127)
    expect(lines[1]).toMatch(/^CMP001,/);
    expect(lines[2]).toMatch(/^CMP002,/);
    expect(lines[3]).toMatch(/^CMP003,/);
    expect(lines.length).toBe(4); // header + 3 data rows
  });
});

describe("writeTopCpa", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await mkdtemp(path.join(tmpdir(), "writer-test-"));
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true });
  });

  it("writes top campaigns sorted by CPA ascending, excludes zero conversions", async () => {
    const results = computeResults(makeAccumulators());
    const outPath = path.join(tmpDir, "top10_cpa.csv");
    await writeTopCpa(results, outPath, 10);

    const content = await readFile(outPath, "utf-8");
    const lines = content.trim().split("\n");

    expect(lines[0]).toBe("campaign_id,total_impressions,total_clicks,total_spend,total_conversions,CTR,CPA");
    // CMP001 CPA=3.47 (lowest), CMP002 CPA=6.56
    expect(lines[1]).toMatch(/^CMP001,/);
    expect(lines[2]).toMatch(/^CMP002,/);
    // CMP003 excluded (zero conversions)
    expect(lines.length).toBe(3); // header + 2 data rows
  });
});
