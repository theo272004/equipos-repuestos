---
name: registrar-intervencion
description: >-
  Usa esta skill cuando el usuario dicte o describa un mantenimiento, reparación o inspección realizada en planta
  para dejarla documentada con fecha, zona/estación, qué se hizo para repararlo, repuestos y pendientes.
---

# Registrar Intervención o Reparación en Planta

Cada reparación o mantenimiento debe quedar con trazabilidad completa para consulta futura y posterior legalización en Fracttal.

## Pasos

1. Confirma el código interno del equipo:
   ```bash
   npm run mtto -- buscar "<nombre del equipo>"
   ```
2. Reúne los datos mínimos (pregunta si falta alguno clave):
   - **Equipo** (`--eq`): código interno (ej. `17334017`) o nombre oficial.
   - **Fecha** (`--fecha`): `AAAA-MM-DD`.
   - **Tipo** (`--tipo`): `parada` | `correctiva` | `rutina` | `arranque`.
   - **Técnico / Grupo** (`--quien`): nombre(s).
   - **Zona / Estación** (`--zona`): qué estación, eje o sistema se intervino.
   - **Qué se hizo para repararlo** (`--hecho`): descripción técnica clara (desmontaje, ajuste, calibración, prueba).
   - **Pendientes** (`--pendiente`, opcional): si quedó algo por revisar o pedir en la siguiente intervención.
   - **Repuestos** (`--repuesto`, opcional): `"codigo:descripcion:cantidad"` (ej. `"741203124:Correa dentada T20/1460:1"`).
   - **OT Fracttal** (`--ot-fracttal`, opcional): solo si ya fue legalizada en Fracttal.
3. Ejecuta el registro determinista:
   ```bash
   npm run mtto -- registrar --eq "<cod>" --fecha "<AAAA-MM-DD>" --tipo "<tipo>" --quien "<tecnico>" --zona "<zona>" --hecho "<detalle>"
   ```
4. Verifica que el comando corrió la sincronización (`obsidian-mtto/`, `export-fracttal/` y `bump-assets.mjs`). Si se pasó `--no-sync`, ejecuta `npm run sync`.
5. Si el usuario también quiere reflejarlo en tiempo real en Firebase sin esperar deploy de GitHub Pages, usa las herramientas del servidor MCP (`anotar_mantenimiento` / `registrar_cambio_pieza` en `mcp/`).
