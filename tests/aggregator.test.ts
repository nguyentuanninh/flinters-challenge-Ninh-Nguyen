import { describe, it, expect } from "vitest";
import { aggregateCsv } from "../src/aggregator.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(__dirname, "fixtures", "sample.csv");

describe("aggregateCsv", () => {
  it("aggregates totals by campaign_id", async () => {
    const results = await aggregateCsv(fixturePath);

    expect(results.size).toBe(3);

    const cmp001 = results.get("CMP001")!;
    expect(cmp001.totalImpressions).toBe(26000);
    expect(cmp001.totalClicks).toBe(640);
    expect(cmp001.totalSpend).toBeCloseTo(93.70, 2);
    expect(cmp001.totalConversions).toBe(27);

    const cmp002 = results.get("CMP002")!;
    expect(cmp002.totalImpressions).toBe(16500);
    expect(cmp002.totalClicks).toBe(270);
    expect(cmp002.totalSpend).toBeCloseTo(59.00, 2);
    expect(cmp002.totalConversions).toBe(9);

    const cmp003 = results.get("CMP003")!;
    expect(cmp003.totalImpressions).toBe(11000);
    expect(cmp003.totalClicks).toBe(140);
    expect(cmp003.totalSpend).toBeCloseTo(35.00, 2);
    expect(cmp003.totalConversions).toBe(0);
  });

  it("handles empty file with only header", async () => {
    const emptyFixture = path.join(__dirname, "fixtures", "empty.csv");
    const fs = await import("node:fs/promises");
    await fs.writeFile(emptyFixture, "campaign_id,date,impressions,clicks,spend,conversions\n");
    const results = await aggregateCsv(emptyFixture);
    expect(results.size).toBe(0);
    await fs.unlink(emptyFixture);
  });
});
