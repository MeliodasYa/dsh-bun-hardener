# dsh-bun-hardener

Zero-token Bun runtime security auditor: flags Bun.spawn(['sh','-c',...]) shell injection, Bun.serve missing maxRequestBodySize DoS cap, Bun.file() path traversal from req.url, fetch({ tls: { rejectUnauthorized: false } }), and bun:sqlite missing WAL/foreign_keys, with a hardened Bun server template.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `bun_hardener_scan`: Scan Bun TS/JS code for Bun.spawn shell injection, missing maxRequestBodySize, Bun.file traversal, disabled TLS verify, and bun:sqlite pragma gaps.
- `bun_hardener_generate_server`: Generate zero-dep hardened Bun.serve config & root-pinned file resolver from 'port=3000 maxBodyMb=2 publicDir=./public'.

## Develop

```bash
npm run check
```

## License

MIT
