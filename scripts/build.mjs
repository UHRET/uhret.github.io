import { rm } from "node:fs/promises";
import Eleventy from "@11ty/eleventy";

const review = process.argv.includes("--review");
const output = review ? "_review" : "_site";
await rm(output, { recursive: true, force: true });
await new Eleventy("src", output, review ? { configPath: "eleventy.review.cjs" } : {}).write();
