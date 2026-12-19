/**
 * dsh-bun-hardener — Browser UI (Apple HIG Bun Hardener Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-bun-hardener",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-bun-hardener-panel";
    const SIDE_ID = "dsh-bun-hardener-side";
    const API_BASE = "/dsh-bun-hardener/api";
    const STYLE_ID = "dsh-bun-hardener-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Bun Hardener",
        "subtitle": "Bun.spawn sh -c · No maxBodySize · Bun.file Traversal · TLS Off · bun:sqlite WAL",
        "auditTab": "Bun Risks",
        "guardTab": "Server Guard Gen",
        "hits": "Bun Risks",
        "scanBtn": "Audit Bun App",
        "genBtn": "Generate Bun Server",
        "noScan": "Click Audit Bun App to catch shell injection, Bun.file traversal, and uncapped bodies.",
        "cleanMsg": "Bun server enforces maxRequestBodySize, strict root file bounds, and verified TLS."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Bun Hardener 运行时加固",
        "subtitle": "spawn 命令注入 · 缺请求体上限 · Bun.file 穿越 · 关 TLS 校验 · sqlite 缺 WAL",
        "auditTab": "Bun 隐患",
        "guardTab": "安全服务端生成",
        "hits": "Bun 风险",
        "scanBtn": "审计 Bun 代码",
        "genBtn": "生成加固 Bun.serve",
        "noScan": "点击「审计 Bun 代码」，抓出路径穿越读敏感文件与命令注入风险。",
        "cleanMsg": "Bun 服务请求上限、静态文件根隔离与 TLS 校验均符合安全基线！"
      }
    };

    const CSS = `
.bn-root { --bn-bg:#f5f5f7; --bn-surface:#ffffff; --bn-glass:rgba(255,255,255,0.78); --bn-fill:rgba(118,118,128,0.12); --bn-border:rgba(60,60,67,0.12); --bn-text:#1d1d1f; --bn-text-2:rgba(29,29,31,0.68); --bn-blue:#0071e3; --bn-green:#248a3d; --bn-red:#d70015; --bn-red-tint:rgba(255,59,48,0.14); --bn-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --bn-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--bn-font); color:var(--bn-text); background:var(--bn-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .bn-root,[data-theme="dark"] .bn-root,[data-color-mode="dark"] .bn-root { --bn-bg:#000000; --bn-surface:#1c1c1e; --bn-glass:rgba(28,28,30,0.78); --bn-fill:rgba(118,118,128,0.24); --bn-border:rgba(255,255,255,0.12); --bn-text:#f5f5f7; --bn-text-2:rgba(245,245,247,0.70); --bn-blue:#0a84ff; --bn-green:#30d158; --bn-red:#ff453a; --bn-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .bn-root { --bn-bg:#000000; --bn-surface:#1c1c1e; --bn-glass:rgba(28,28,30,0.78); --bn-fill:rgba(118,118,128,0.24); --bn-border:rgba(255,255,255,0.12); --bn-text:#f5f5f7; --bn-text-2:rgba(245,245,247,0.70); --bn-blue:#0a84ff; --bn-green:#30d158; --bn-red:#ff453a; --bn-red-tint:rgba(255,69,58,0.18); } }
.bn-num { font-variant-numeric:tabular-nums; }
.bn-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--bn-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--bn-border); flex-wrap:wrap; }
.bn-seg { display:inline-flex; padding:2px; gap:2px; background:var(--bn-fill); border-radius:10px; }
.bn-seg button { border:0; background:transparent; color:var(--bn-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.bn-seg button[aria-selected="true"] { background:var(--bn-surface); color:var(--bn-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.bn-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--bn-fill); color:var(--bn-text); }
.bn-btn-primary { background:var(--bn-blue); color:#fff; }
.bn-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.bn-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.bn-card { background:var(--bn-surface); border:1px solid var(--bn-border); border-radius:14px; padding:13px 15px; }
.bn-kpi-label { font-size:11px; color:var(--bn-text-2); font-weight:500; }
.bn-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.bn-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--bn-border); background:var(--bn-fill); cursor:pointer; }
.bn-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.bn-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--bn-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--bn-text); font-family:var(--bn-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M5 13L6 8L12 6L18 8L19 13L18 17L12 19L6 17L5 13M9 12L9.5 12M14.5 12L15 12" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "bn-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("port=3000 maxBodyMb=2 publicDir=./public");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "bn-root" },
        h("div", { className: "bn-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--bn-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "bn-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "bn-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "bn-btn bn-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "bn-body" },
          h("div", { className: "bn-bento bn-num" },
            h("div", { className: "bn-card" }, h("div", { className: "bn-kpi-label" }, t.filesScanned), h("div", { className: "bn-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "bn-card" }, h("div", { className: "bn-kpi-label" }, t.hits), h("div", { className: "bn-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--bn-red)" : "var(--bn-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "bn-card" }, h("div", { className: "bn-kpi-label" }, t.critical), h("div", { className: "bn-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--bn-red)" : "var(--bn-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "bn-card" }, h("div", { className: "bn-kpi-label" }, t.liveAlerts), h("div", { className: "bn-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "bn-card", style: { color: "var(--bn-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "bn-card", style: { color: "var(--bn-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "bn-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--bn-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "bn-badge", style: { background: "var(--bn-red-tint)", color: "var(--bn-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--bn-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--bn-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "bn-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "bn-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "bn-btn bn-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--bn-mono)", fontSize: 11.5, background: "var(--bn-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "bn-pill bn-num", onClick, title: "Open Bun Hardener" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `BUN · ${c} risks` : "BUN · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 182, label: () => "Bun Hardener" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Bun Hardener",
          guide: [{ id: "bnguide", order: 172, title: () => "Bun Hardener", description: () => "Bun Runtime Shell, Serve & File Security Auditor" }],
        }), "dsh-bun-hardener: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-bun-hardener-hdr", order: 154 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
