export interface CampaignAccumulator {
  campaignId: string;
  totalImpressions: number;
  totalClicks: number;
  totalSpend: number;
  totalConversions: number;
}

export interface CampaignResult {
  campaignId: string;
  totalImpressions: number;
  totalClicks: number;
  totalSpend: number;
  totalConversions: number;
  ctr: number;
  cpa: number | null;
}
