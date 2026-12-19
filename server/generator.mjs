function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "port=3000 maxBodyMb=2 publicDir=./public" } = {}) {
  const kv = parseKv(input);
  const port = Number(kv.port || 3000);
  const maxBodyMb = Number(kv.maxBodyMb || 2);
  const publicDir = kv.publicDir || "./public";
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !Number.isFinite(maxBodyMb) || maxBodyMb <= 0 || maxBodyMb > 100) {
    return { ok: false, error: "Invalid port (1..65535) or maxBodyMb (1..100)." };
  }
  const lines = [
    "import path from \"node:path\";",
    "export const BUN_SERVER_CFG = { port: " + port + ", maxRequestBodySize: " + Math.round(maxBodyMb * 1024 * 1024) + ", publicRoot: path.resolve(" + JSON.stringify(publicDir) + ") };",
    "",
    "export function resolvePublicFile(reqPathname) {",
    "  const cleaned = String(reqPathname || \"/\").replace(/^\\/+/, \"\");",
    "  const target = path.resolve(BUN_SERVER_CFG.publicRoot, cleaned);",
    "  const rel = path.relative(BUN_SERVER_CFG.publicRoot, target);",
    "  if (!rel || rel.startsWith(\"..\") || path.isAbsolute(rel)) return null;",
    "  return target;",
    "}",
  ];
  return { ok: true, port, maxBodyMb, publicDir, code: lines.join("\n") + "\n" };
}
