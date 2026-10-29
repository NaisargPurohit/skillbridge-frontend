import { checkAssets, printCheckSummary } from './checkAssets.mjs';

const report = checkAssets();
printCheckSummary(report);
process.exit(report.success ? 0 : 1);
