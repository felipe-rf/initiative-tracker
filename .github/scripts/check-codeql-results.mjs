import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const resultsDirectory = process.argv[2];

if (!resultsDirectory) {
  throw new Error("Provide the SARIF results directory.");
}

async function findSarifFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await findSarifFiles(entryPath)));
    } else if (entry.isFile() && entry.name.endsWith(".sarif")) {
      files.push(entryPath);
    }
  }

  return files;
}

const sarifFiles = await findSarifFiles(resultsDirectory);
if (sarifFiles.length === 0) {
  throw new Error(`CodeQL produced no SARIF files in ${resultsDirectory}.`);
}

const findings = [];
for (const file of sarifFiles) {
  const report = JSON.parse(await readFile(file, "utf8"));
  if (!Array.isArray(report.runs)) {
    throw new Error(`Invalid SARIF report: ${file} has no runs array.`);
  }

  for (const run of report.runs) {
    for (const result of run.results ?? []) {
      const location = result.locations?.[0]?.physicalLocation;
      const artifact = location?.artifactLocation?.uri ?? "unknown file";
      const line = location?.region?.startLine;
      findings.push(
        `${result.ruleId ?? "unknown rule"} at ${artifact}${line ? `:${line}` : ""}`,
      );
    }
  }
}

if (findings.length > 0) {
  console.error(
    `CodeQL found ${findings.length} issue(s); deployment is blocked:\n- ${findings.join("\n- ")}`,
  );
  process.exitCode = 1;
} else {
  console.log("CodeQL reported no findings; deployment may proceed.");
}
