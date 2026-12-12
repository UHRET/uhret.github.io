import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import Eleventy from "@11ty/eleventy";
import { writeArchiveFixture } from "./archive-fixtures.mjs";

if (process.argv.length !== 3) {
  throw new Error("Usage: npm run build:archive-review -- /path/to/new-review-directory");
}

const root = resolve(process.argv[2]);
mkdirSync(root);
const fixture = join(root, "fixture");
const output = join(root, "site");
writeArchiveFixture(fixture);
process.env.UHRET_ARCHIVE_FIXTURE = fixture;
process.env.UHRET_ARCHIVE_OUTPUT = output;
await new Eleventy("src", output, { configPath: "tests/eleventy.archive.cjs" }).write();
console.log("Review site:", output);
console.log("Fixture source:", fixture);
