import { Command } from "commander";
import path from "node:path";
import { aggregateCsv } from "./aggregator.js";
import { computeResults, writeTopCtr, writeTopCpa } from "./writer.js";

const program = new Command();

program
  .name("ad-aggregator")
  .description("Aggregate ad performance data from CSV")
  .requiredOption("-i, --input <path>", "Path to input CSV file")
  .requiredOption("-o, --output <dir>", "Path to output directory")
  .parse();

const opts = program.opts<{ input: string; output: string }>();

const inputPath = path.resolve(opts.input);
const outputDir = path.resolve(opts.output);

console.log(`Processing: ${inputPath}`);
const startTime = performance.now();

const stats = await aggregateCsv(inputPath);
const results = computeResults(stats);

const ctrPath = path.join(outputDir, "top10_ctr.csv");
const cpaPath = path.join(outputDir, "top10_cpa.csv");

await writeTopCtr(results, ctrPath, 10);
await writeTopCpa(results, cpaPath, 10);

const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
console.log(`Done in ${elapsed}s`);
console.log(`Campaigns processed: ${stats.size}`);
console.log(`Output: ${ctrPath}`);
console.log(`Output: ${cpaPath}`);

const memUsage = process.memoryUsage();
console.log(`Peak RSS: ${(memUsage.rss / 1024 / 1024).toFixed(1)} MB`);
