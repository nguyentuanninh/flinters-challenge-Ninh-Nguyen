import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { CampaignAccumulator, CampaignResult } from "./types.js";

export function computeResults(
  stats: Map<string, CampaignAccumulator>
): CampaignResult[] {
  const results: CampaignResult[] = [];

  for (const acc of stats.values()) {
    const ctr = acc.totalImpressions > 0
      ? acc.totalClicks / acc.totalImpressions
      : 0;
    const cpa = acc.totalConversions > 0
      ? acc.totalSpend / acc.totalConversions
      : null;

    results.push({
      campaignId: acc.campaignId,
      totalImpressions: acc.totalImpressions,
      totalClicks: acc.totalClicks,
      totalSpend: acc.totalSpend,
      totalConversions: acc.totalConversions,
      ctr,
      cpa,
    });
  }

  return results;
}

function formatRow(r: CampaignResult): string {
  return [
    r.campaignId,
    r.totalImpressions,
    r.totalClicks,
    r.totalSpend.toFixed(2),
    r.totalConversions,
    r.ctr.toFixed(4),
    r.cpa !== null ? r.cpa.toFixed(2) : "",
  ].join(",");
}

const CSV_HEADER = "campaign_id,total_impressions,total_clicks,total_spend,total_conversions,CTR,CPA";

export async function writeTopCtr(
  results: CampaignResult[],
  outputPath: string,
  limit: number
): Promise<void> {
  const sorted = [...results].sort((a, b) => b.ctr - a.ctr);
  const top = sorted.slice(0, limit);
  const lines = [CSV_HEADER, ...top.map(formatRow)].join("\n") + "\n";
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, lines, "utf-8");
}

export async function writeTopCpa(
  results: CampaignResult[],
  outputPath: string,
  limit: number
): Promise<void> {
  const withConversions = results.filter((r) => r.cpa !== null);
  const sorted = withConversions.sort((a, b) => a.cpa! - b.cpa!);
  const top = sorted.slice(0, limit);
  const lines = [CSV_HEADER, ...top.map(formatRow)].join("\n") + "\n";
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, lines, "utf-8");
}
