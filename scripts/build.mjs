import { mkdtemp, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import roster from "./event-rosters.cjs";
import Eleventy from "@11ty/eleventy";

if (process.argv[2] === "--private-review") {
  if (process.argv.length !== 4) throw new Error("Usage: node scripts/build.mjs --private-review /absolute/roster.json");
  const input = roster.externalRosterPath(process.argv[3]);
  const output = await mkdtemp(join(dirname(input), "review-"));
  process.env.UHRET_PRIVATE_ROSTER_PATH = input;
  process.env.UHRET_PRIVATE_OUTPUT_PATH = output;
  await new Eleventy("src", output, { configPath: "eleventy.private.cjs" }).write();
  console.log(`Private review output: ${output}`);
} else {
  await buildStandard();
}

async function buildStandard() {
  const synthetic = process.argv.includes("--synthetic");
  const review = process.argv.includes("--review");
  const output = synthetic ? "_synthetic" : review ? "_review" : "_site";
  const configPath = synthetic ? "tests/eleventy.organization.cjs" : review ? "eleventy.review.cjs" : undefined;

  await rm(output, { recursive: true, force: true });
  await new Eleventy("src", output, { configPath }).write();
}
