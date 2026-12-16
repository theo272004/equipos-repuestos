---
name: sincronizar-entorno
description: >-
  Usa esta skill al terminar cambios en el repositorio, datos, fichas o scripts para validar sintaxis,
  regenerar la memoria Obsidian, actualizar CSVs de Fracttal, correr pruebas y preparar el push a GitHub.
---

# Sincronizar y Validar el Entorno Completo

## Pasos

1. Ejecuta la sincronización integral del repositorio:
   ```bash
   npm run sync
   ```
   Esto valida la sintaxis de todos los `.js` de `assets/js/` y scripts clave, regenera `obsidian-mtto/`, regenera `export-fracttal/` y actualiza las marcas `?v=` en `index.html` y `reporte.html`.
2. Corre las pruebas unitarias del servidor MCP:
   ```bash
   npm run test:mcp
   ```
3. Revisa el estado de Git para asegurarte de que no haya credenciales, `.env` ni archivos de `manuales/_almacen/` listos para subirse:
   ```bash
   git status --short
   ```
4. Haz commit semántico y `git push` cuando el usuario lo indique.
