---
name: legalizar-fracttal
description: >-
  Usa esta skill cuando el usuario quiera preparar, revisar o legalizar órdenes de trabajo (OT) y actividades
  de mantenimiento en Fracttal para auditorías, o consultar qué trabajos faltan por cerrar en Fracttal.
---

# Legalizar Actividades y OTs en Fracttal (Auditoría)

Fracttal es el sistema oficial auditable de la empresa. Todo mantenimiento registrado en la app/repositorio debe quedar legalizado con su número de OT en Fracttal.

## Pasos

1. Lista las intervenciones pendientes de legalizar:
   ```bash
   npm run mtto -- cola-fracttal
   ```
   También puedes revisar el archivo tabular `export-fracttal/ots-para-legalizar-fracttal.csv` o la nota `obsidian-mtto/00-Inicio/Cola-Legalizacion-Fracttal.md`.
2. Para preparar la carga/transcripción en Fracttal, redacta cada registro con estructura auditable GMP:
   - **Activo y Código:** código de 8 dígitos + nombre oficial.
   - **Sub-equipo / Zona:** estación o eje intervenido.
   - **Tipo de actividad:** Preventivo (`rutina` / `parada`) o Correctivo (`correctiva`).
   - **Fecha y Responsable:** `AAAA-MM-DD` + técnico/grupo.
   - **Descripción técnica ejecutada:** qué se inspeccionó, qué se reparó, cómo se probó y en qué estado se entregó a producción.
   - **Repuestos consumidos / pendientes:** códigos internos y cantidades.
3. Cuando el usuario confirme el número de OT creado/cerrado en Fracttal, márcalo como legalizado en el repositorio:
   ```bash
   npm run mtto -- legalizar --id "<insp-id>" --ot "<OT-FRACTTAL>" --nota "Legalizado en Fracttal"
   ```
4. Verifica la actualización con `npm run sync` para regenerar `Cola-Legalizacion-Fracttal.md` y `ots-para-legalizar-fracttal.csv`.
