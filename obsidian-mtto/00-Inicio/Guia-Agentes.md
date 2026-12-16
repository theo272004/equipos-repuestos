---
tipo: moc
tags: [inicio, agentes]
---

# 🤖 Guía Rápida para Agentes Autónomos

Este repositorio conecta en un solo entorno:
1. **App Web** (`index.html` + `assets/js/` + Firebase)
2. **Memoria Obsidian** (`obsidian-mtto/`)
3. **CLI Determinista** (`scripts/agente-mtto.mjs`)
4. **Tablas Fracttal** (`export-fracttal/`)
5. **Servidor MCP en vivo** (`mcp/`)

## Comandos principales
- `npm run mtto -- buscar <texto>` — encuentra equipo y ruta de su nota Obsidian.
- `npm run mtto -- ficha <cod_o_nombre>` — expediente completo (zonas, reparaciones, pendientes, repuestos, manuales).
- `npm run mtto -- registrar ...` — registra nueva reparación/intervención y actualiza la app + Obsidian + Fracttal.
- `npm run mtto -- cola-fracttal` — lista qué falta por legalizar en Fracttal.
- `npm run mtto -- legalizar --id <id> --ot <OT>` — cierra la OT en la bitácora.
- `npm run sync` — valida sintaxis y regenera todo el entorno antes de subir a GitHub.

Ver instrucciones completas en `AGENTS.md` y skills en `.agents/skills/`.
