# Ad Performance Aggregator

A CLI tool that processes a large CSV dataset (~1GB) of advertising performance records and produces aggregated analytics per campaign.

## Setup

### Prerequisites

- Node.js 20+
- npm

### Install

```bash
npm install
```

## How to Run

```bash
npx tsx src/index.ts --input ad_data.csv --output results/
```

This reads the input CSV, aggregates metrics by `campaign_id`, and writes two output files:

- `results/top10_ctr.csv` — Top 10 campaigns by highest CTR (Click-Through Rate)
- `results/top10_cpa.csv` — Top 10 campaigns by lowest CPA (Cost Per Acquisition), excluding zero-conversion campaigns

### Docker

```bash
docker build -t ad-aggregator .
docker run --rm -v $(pwd):/data ad-aggregator --input /data/ad_data.csv --output /data/results/
```

## Running Tests

```bash
npm test
```

## Libraries Used

| Library | Purpose |
|---------|---------|
| `commander` | CLI argument parsing |
| `typescript` | Type safety |
| `tsx` | Run TypeScript directly without build step |
| `vitest` | Test runner |

All CSV processing uses Node.js built-in modules (`readline`, `fs`) — no external CSV parsing library needed.

## Design Decisions

- **Streaming with `readline`**: The file is read line-by-line via `fs.createReadStream` + `readline.createInterface`. This keeps memory usage constant regardless of file size — only one line is in memory at a time.
- **No CSV library**: The data schema is simple (no quoted fields, no commas in values), so `line.split(",")` is sufficient and avoids the overhead of a full CSV parser.
- **Single-pass aggregation**: All metrics are accumulated in a `Map<string, CampaignAccumulator>` during one pass through the file. With only ~50 campaigns, the map is trivially small.
- **Malformed row handling**: Rows with fewer than 6 fields or non-numeric values are silently skipped, ensuring the program doesn't crash on bad data.

## Performance

Benchmarked on the ~1GB dataset (26,843,544 rows, 50 campaigns):

| Metric | Value |
|--------|-------|
| Processing time | ~13s |
| Peak RSS memory | ~96 MB |
| Campaigns processed | 50 |

Memory stays low because only the current line and the small aggregation map are held in memory.
