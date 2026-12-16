# CLAUDE.md

Este repositorio usa [`AGENTS.md`](./AGENTS.md) como fuente única de verdad para arquitectura, fuentes de verdad, comandos CLI (`npm run mtto`, `npm run sync`) y reglas operativas.

- Lee `AGENTS.md` al iniciar.
- Consulta las skills modulares del proyecto en `.agents/skills/` según la tarea (`consultar-memoria`, `registrar-intervencion`, `legalizar-fracttal`, `sincronizar-entorno`).
- Para consultar o registrar en vivo contra Firebase desde un cliente MCP, usa `mcp/stdio.mjs` (ver `mcp/README.md`).
