---
name: consultar-memoria
description: >-
  Usa esta skill cuando necesites consultar rápidamente qué zonas se han intervenido en un equipo,
  qué hicimos en reparaciones anteriores, qué repuestos faltan o están en stock 0, y qué queda pendiente.
---

# Consultar Memoria Operativa del Equipo

Usa el CLI del entorno y la bóveda `obsidian-mtto/` en lugar de leer archivos de datos masivos completos.

## Pasos

1. Si no conoces el código interno exacto (8 dígitos) del equipo, búscalo primero:
   ```bash
   npm run mtto -- buscar "<nombre o codigo>"
   ```
   Si la persona dice qué le molesta («suena duro el sellado de la Blister 3»), ve directo a la parte:
   ```bash
   npm run mtto -- parte "blister 3" "suena duro el sellado"
   ```
   Responde en este orden: si hay repuesto y dónde, qué ha pasado, qué se hace normalmente, código. Da la fecha del corte de almacén.
2. Obtén el expediente unificado del equipo (zonas atacadas, zonas por revisar, reparaciones con fecha, componentes seguidos, repuestos en stock 0 y manuales):
   ```bash
   npm run mtto -- ficha "<codigo_o_nombre>"
   ```
3. Si necesitas explorar conexiones transversales (qué otras máquinas comparten la misma estación o el mismo repuesto):
   - Lee la nota del equipo en `obsidian-mtto/01-Equipos/` (su ruta exacta sale en el comando `buscar`).
   - Navega a la zona en `obsidian-mtto/02-Zonas/` o al repuesto compartido en `obsidian-mtto/03-Repuestos/`.
4. Para alertas globales de planta:
   - `obsidian-mtto/00-Inicio/MOC-Planta.md`
   - `obsidian-mtto/00-Inicio/Consumo-y-Alertas.md`
   - `obsidian-mtto/00-Inicio/Cola-Legalizacion-Fracttal.md`
