---
tipo: mantenimiento
id: "insp-20261203-17333005-botadores"
fecha: 2026-12-03
equipo: "17333005"
tecnico: "Bladimir"
estado: "abierta"
fracttal_estado: "pendiente"
fracttal_ot: ""
tags: [mantenimiento, pendiente, pendiente-fracttal]
---

# Mantenimiento 2026-12-03 · [[17333005 - Encapsuladora BOSCH GKF 2600]]

- **ID Registro:** `insp-20261203-17333005-botadores`
- **Fecha:** 2026-12-03
- **Tipo:** correctiva
- **Técnico / Grupo:** Bladimir
- **Estado del trabajo:** abierta
- **Zonas atacadas:** [[Estación de rechazo]] · [[Descarga y limpieza de moldes]] · [[Eléctrico, sensores y HMI]]

## Qué se revisó
Estación de rechazo (posición 7): botadores de cápsulas no conformes. Estación de limpieza (posición 12): pines de soplado. Tomacorrientes del equipo.

## Qué hicimos para repararlo
Los botadores de cápsulas no conformes estaban doblados: se reemplazaron los más deteriorados y se enderezaron los demás. En las pruebas algunos seguían rozando las estaciones después de subir y se ajustaron para reducir el roce. En otro llamado se cambiaron 8 pines de soplado y se recuperaron los faltantes. Un tomacorriente tenía falso contacto y se ajustaron las conexiones. Reportes H20261203-2811, H20261203-2806 y H20261203-2810.

## Pendientes / Por revisar
- [ ] **(alta)** Estación de rechazo: seguimiento al roce de los botadores. Si vuelve, cambiar el estribo (Bosch 8-104-308-177) · Cód: `724002271`

## Legalización en Fracttal
- **Estado:** ⏳ Pendiente por legalizar en Fracttal
- **Comando para cerrar:** `npm run mtto -- legalizar --id insp-20261203-17333005-botadores --ot <OT-FRACTTAL>`
