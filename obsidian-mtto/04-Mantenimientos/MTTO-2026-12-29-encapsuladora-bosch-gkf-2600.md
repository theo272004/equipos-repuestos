---
tipo: mantenimiento
id: "insp-20261229-17333005-pantalla-hmi"
fecha: 2026-12-29
equipo: "17333005"
tecnico: ""
estado: "abierta"
fracttal_estado: "pendiente"
fracttal_ot: ""
tags: [mantenimiento, pendiente, pendiente-fracttal]
---

# Mantenimiento 2026-12-29 · [[17333005 - Encapsuladora BOSCH GKF 2600]]

- **ID Registro:** `insp-20261229-17333005-pantalla-hmi`
- **Fecha:** 2026-12-29
- **Tipo:** correctiva
- **Técnico / Grupo:** —
- **Estado del trabajo:** abierta
- **Zonas atacadas:** [[Eléctrico, sensores y HMI]]

## Qué se revisó
Pantalla HMI (panel de mando), PC industrial VPB40.3 y alarma 78.

## Qué hicimos para repararlo
La pantalla de mando quedó en blanco de forma progresiva y no permitía operar. Se conectó un monitor externo a la salida XDVI del PC industrial, con los cables XVID (negro) y XSER (violeta) de la pantalla desconectados, y apareció el programa de la máquina: el PC funciona y la falla está en la pantalla o en su cable. Luego salió la alarma 78, «Error de datos en PLC (sesión finalizada sin SAI)», y el equipo no se movía. Se restableció con un apagado y encendido completos desde el interruptor principal, sin necesidad de reconectar el cable XSER. Queda con monitor provisional. Reporte con fotos en la pestaña Documentos.

## Pendientes / Por revisar
- [ ] **(alta)** Pantalla HMI Bosch Rexroth VDP40.3ALN-D1-NN-NN-01 (R-911-173-921): revisión electrónica, y cambio si no se puede reparar. Comparar la referencia con la placa trasera antes de pedir
- [ ] **(media)** SAI Bosch Rexroth VAU01.1U (R-911-171-024): revisar cable USB y acumulador
- [ ] **(media)** Fijar el monitor provisional y sus cables, y dejar identificados los cables XVID y XSER de la pantalla, que quedan desconectados
- [ ] **(alta)** Validar parada de emergencia, puertas, marcha a pasos, receta y contadores, y avisar a Calidad

## Legalización en Fracttal
- **Estado:** ⏳ Pendiente por legalizar en Fracttal
- **Comando para cerrar:** `npm run mtto -- legalizar --id insp-20261229-17333005-pantalla-hmi --ot <OT-FRACTTAL>`
