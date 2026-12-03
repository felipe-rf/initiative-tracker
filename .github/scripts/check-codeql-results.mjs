import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const resultsDirectory = process.argv[2];
const dismissedAlertsFile = process.argv[3];

if (!resultsDirectory || !dismissedAlertsFile) {
  throw new Error("Provide the SARIF results directory and dismissed alerts file.");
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

const dismissedAlertsContent = await readFile(dismissedAlertsFile, "utf8");
const dismissedAlerts = dismissedAlertsContent
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const findings = [];
const ignoredFindings = [];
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
      const ruleId = result.ruleId ?? "unknown rule";
      const description = `${ruleId} at ${artifact}${line ? `:${line}` : ""}`;
      const wasDismissed = dismissedAlerts.some(
        (alert) =>
          alert.ruleId === ruleId &&
          alert.path === artifact &&
          alert.startLine === line,
      );

      if (wasDismissed) {
        ignoredFindings.push(description);
      } else {
        findings.push(description);
      }
    }
  }
}

if (ignoredFindings.length > 0) {
  console.log(
    `Ignoring ${ignoredFindings.length} dismissed CodeQL issue(s):\n- ${ignoredFindings.join("\n- ")}`,
  );
}

if (findings.length > 0) {
  console.error(
    `CodeQL found ${findings.length} issue(s); deployment is blocked:\n- ${findings.join("\n- ")}`,
  );
  process.exitCode = 1;
} else {
  console.log("CodeQL reported no findings; deployment may proceed.");
}
