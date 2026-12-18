import * as pathUtil from "node:path";
import * as fs from "node:fs/promises";
import { styleText } from "node:util";
import Builder from "./builder.js";
async function folderExists(dirPath) { // ob: stole this from google
  // used to check if its inside the monorepo to put it directly inside scratch-gui
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

console.log(styleText("magenta", "Almost done..."))
const diry = pathUtil.join(import.meta.dirname, "../../scratch-gui");
const outputDirectory = pathUtil.join(import.meta.dirname, "../build");
const l10nOutput = pathUtil.join(import.meta.dirname, "../build-l10n");

const builder = new Builder("production");
const build = await builder.build();

await build.export(outputDirectory);
console.log(`Built to ${outputDirectory}`);
if (await folderExists(outputDirectory)) {
  console.log(styleText("green", "Looks like the build succeded!"))
} else {
  console.log(styleText("red", "The output directory does not exist! Something must have gone wrong during building process."))
}
await build.exportL10N(l10nOutput);
console.log(`Exported L10N to ${l10nOutput},`);
