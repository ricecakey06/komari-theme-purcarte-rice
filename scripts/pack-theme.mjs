import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const manifestPath = path.join(root, "komari-theme.json");
const previewPath = path.join(root, "preview.png");
const distDir = path.join(root, "dist");

for (const required of [
  manifestPath,
  previewPath,
  path.join(distDir, "index.html"),
]) {
  if (!fs.existsSync(required)) {
    console.error(`Missing required theme file: ${required}`);
    process.exit(1);
  }
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
const short = String(manifest.short || "Purcarte-Rice").replace(/[^\w-]/g, "");
const zipPath = path.join(root, `${short}.zip`);
const stageDir = path.join(root, ".theme-stage");

fs.rmSync(stageDir, { recursive: true, force: true });
fs.rmSync(zipPath, { force: true });
fs.mkdirSync(stageDir, { recursive: true });

fs.copyFileSync(manifestPath, path.join(stageDir, "komari-theme.json"));
fs.copyFileSync(previewPath, path.join(stageDir, "preview.png"));
fs.cpSync(distDir, path.join(stageDir, "dist"), { recursive: true });

try {
  if (process.platform === "win32") {
    // Write standard POSIX '/' entry names so Linux Komari servers extract subdirectories cleanly.
    const psScript = `
      Add-Type -AssemblyName System.IO.Compression
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      $stage = (Resolve-Path '${stageDir}').Path
      $zip = [System.IO.Compression.ZipFile]::Open('${zipPath}', [System.IO.Compression.ZipArchiveMode]::Create)
      try {
        Get-ChildItem -Path $stage -Recurse -File | ForEach-Object {
          $rel = $_.FullName.Substring($stage.Length + 1).Replace('\\', '/')
          [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
      } finally {
        $zip.Dispose()
      }
    `;
    execFileSync("powershell.exe", ["-NoProfile", "-Command", psScript], {
      stdio: "inherit",
    });
  } else {
    execFileSync("zip", ["-r", zipPath, "."], {
      cwd: stageDir,
      stdio: "inherit",
    });
  }
} finally {
  fs.rmSync(stageDir, { recursive: true, force: true });
}

const sizeKb = (fs.statSync(zipPath).size / 1024).toFixed(1);
console.log(`Packaged Komari theme: ${zipPath} (${sizeKb} KiB)`);
