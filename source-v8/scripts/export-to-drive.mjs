import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distHtml = path.resolve(__dirname, '../dist/index.html');
const driveDir = 'I:\\My Drive\\Chinese\\MING_HIUS_HSK_Clean_LMS_v6_FINAL';
const driveTarget = path.join(driveDir, 'index.html');
const driveBackup = path.join(driveDir, 'index.v6.backup.html');

if (!fs.existsSync(distHtml)) {
  console.error('❌ dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

if (!fs.existsSync(driveDir)) {
  console.error(`❌ Drive directory not found: ${driveDir}`);
  process.exit(1);
}

if (fs.existsSync(driveTarget) && !fs.existsSync(driveBackup)) {
  fs.copyFileSync(driveTarget, driveBackup);
  console.log(`🛡️ Backed up original v6 index.html -> ${driveBackup}`);
}

fs.copyFileSync(distHtml, driveTarget);
const kb = (fs.statSync(driveTarget).size / 1024).toFixed(1);
console.log(`✅ Exported v7.0 single-file app (${kb} KB) -> ${driveTarget}`);
