import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import type { CampaignAccumulator } from "./types.js";

export async function aggregateCsv(
  filePath: string
): Promise<Map<string, CampaignAccumulator>> {
  const stats = new Map<string, CampaignAccumulator>();

  const stream = createReadStream(filePath, { encoding: "utf-8" });
  const rl = createInterface({ input: stream, crlfDelay: Infinity });

  let isHeader = true;

  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      continue;
    }

    const parts = line.split(",");
    if (parts.length < 6) continue;

    const campaignId = parts[0];
    const impressions = parseInt(parts[2], 10);
    const clicks = parseInt(parts[3], 10);
    const spend = parseFloat(parts[4]);
    const conversions = parseInt(parts[5], 10);

    if (isNaN(impressions) || isNaN(clicks) || isNaN(spend) || isNaN(conversions)) {
      continue;
    }

    const existing = stats.get(campaignId);
    if (existing) {
      existing.totalImpressions += impressions;
      existing.totalClicks += clicks;
      existing.totalSpend += spend;
      existing.totalConversions += conversions;
    } else {
      stats.set(campaignId, {
        campaignId,
        totalImpressions: impressions,
        totalClicks: clicks,
        totalSpend: spend,
        totalConversions: conversions,
      });
    }
  }

  return stats;
}
