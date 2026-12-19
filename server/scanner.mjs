import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".rs", ".go", ".svelte", ".astro", ".json", ".yml", ".yaml", ".toml", ".html", ".xml", ".rels"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".toml";
  if (!hashComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/server.ts") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/Bun\.spawn(?:Sync)?\s*\(\s*\[\s*["'](?:sh|bash|cmd)["']\s*,\s*["'](?:-c|\/c)["']/.test(code)) {
      push("BUN_SPAWN_SHELL_INJECTION", "CRITICAL", i, 0,
        "Invoking sh -c / cmd /c via Bun.spawn exposes shell metacharacter command injection.",
        "Pass the executable and argument array directly to Bun.spawn([bin, arg1, arg2]).");
    }
    if (/Bun\.serve\s*\(/.test(code) && !/maxRequestBodySize/.test(full)) {
      push("BUN_SERVE_MISSING_MAX_BODY_SIZE", "HIGH", i, 0,
        "Bun.serve omits maxRequestBodySize, leaving endpoints vulnerable to large-body DoS.",
        "Configure maxRequestBodySize (e.g. 2 * 1024 * 1024) in Bun.serve().");
    }
    if (/Bun\.file\s*\([^)]*(?:url\.pathname|req\.url|params\.)/.test(code) && !/path\.relative|startsWith\s*\(\s*root/.test(full)) {
      push("BUN_FILE_PATH_TRAVERSAL", "CRITICAL", i, 0,
        "Constructing Bun.file() path directly from request URL enables '../' arbitrary file reads.",
        "Resolve under a pinned root and verify path.relative(root, resolved) does not start with '..'.");
    }
    if (/tls\s*:\s*\{[^}]*rejectUnauthorized\s*:\s*false/.test(code)) {
      push("BUN_TLS_VERIFY_DISABLED", "CRITICAL", i, 0,
        "Disabling tls.rejectUnauthorized permits MITM interception of outbound requests.",
        "Remove rejectUnauthorized: false and supply custom CA certs if needed.");
    }
    if (/from\s+["']bun:sqlite["']/.test(code) && !/journal_mode\s*=\s*WAL/i.test(full)) {
      push("BUN_SQLITE_MISSING_WAL_PRAGMA", "MEDIUM", i, 0,
        "bun:sqlite opened without PRAGMA journal_mode = WAL suffers write contention.",
        "Run db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;').");
    }
  }
  return findings;
}
