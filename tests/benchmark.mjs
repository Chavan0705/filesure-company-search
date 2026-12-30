// Run from the project root with node tests/benchmark.mjs
import { readFileSync } from "node:fs";
import { cpus } from "node:os";
import { performance } from "node:perf_hooks";
import { parseCSV, validateCompanies } from "../js/data.js";
import { buildSearchIndex, searchCompanies } from "../js/search.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const index = buildSearchIndex(validateCompanies(parseCSV(csv)));
const cases = [
  "U16488TG1997PTC100685", "Manthan Logistics Private Limited",
  "Manth", "Manthn Logistcs", "Everlien Foods", "ZZZZZZZZZ"
].map(query => ({ options: { query }, samples: [] }));

const warmup = 60;
const runs = 400;
for (let round = -warmup; round < runs; round++) {
  for (const item of cases) {
    const start = performance.now();
    const result = searchCompanies(index, item.options);
    const elapsed = performance.now() - start;
    item.count = result.matches.length;
    if (round >= 0) item.samples.push(elapsed);
  }
}

console.log(process.version, process.platform, process.arch, cpus()[0].model);
console.log(index.length, "companies,", warmup, "warm-ups and", runs, "samples per query");
console.table(cases.map(({ options, samples, count }) => {
  samples.sort((a, b) => a - b);
  const median = (samples[runs / 2 - 1] + samples[runs / 2]) / 2;
  return { query: options.query, count, medianMs: median.toFixed(3),
    p95Ms: samples[Math.ceil(runs * 0.95) - 1].toFixed(3) };
}));
