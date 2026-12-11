import { rm } from "node:fs/promises";
import Eleventy from "@11ty/eleventy";

const synthetic = process.argv.includes("--synthetic");
const review = process.argv.includes("--review");
const output = synthetic ? "_synthetic" : review ? "_review" : "_site";
const configPath = synthetic ? "tests/eleventy.organization.cjs" : review ? "eleventy.review.cjs" : undefined;

await rm(output, { recursive: true, force: true });
await new Eleventy("src", output, { configPath }).write();
