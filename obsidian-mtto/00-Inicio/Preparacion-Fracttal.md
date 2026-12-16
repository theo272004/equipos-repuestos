---
tipo: moc
tags: [inicio, fracttal]
---

# 🚀 Plan de Carga a Fracttal (CMMS)

> Archivos CSV generados automáticamente en `../export-fracttal/`:
> 1. `activos-y-subequipos.csv` (765 filas de activos + zonas/sub-equipos)
> 2. `repuestos-bom.csv` (856 líneas de repuestos por equipo)
> 3. `pendientes-y-hallazgos.csv` (101 pendientes abiertos por zona)
> 4. `resumen-alistamiento-fracttal.csv` (127 equipos evaluados)

## Secuencia recomendada de carga en Fracttal
1. **Activos y Sub-equipos:** importar `activos-y-subequipos.csv` para crear la jerarquía Planta → Equipo → Estación/Zona.
2. **Almacén y BOM:** importar `repuestos-bom.csv` asociando cada repuesto con su código interno al activo correspondiente.
3. **Adjuntar Manuales:** vincular los PDFs de [[MOC-Planta]] (`05-Manuales/`) a cada ficha en Fracttal.
4. **Planes Preventivos y Pendientes:** cargar las tareas abiertas desde `pendientes-y-hallazgos.csv` y las frecuencias del plan DMM-179.

## Top Equipos más listos para migrar primero

| Equipo | Código | Familia | Zonas tocadas | Repuestos | Manual | Alistamiento |
|---|---|---|---|---|---|---|
| [[17334017 - Encelofanadora Marchesini MS235|Encelofanadora Marchesini MS235]] | `17334017` | ensobradora | 6/6 | 13 | ✅ | **100%** |
| [[17333005 - Encapsuladora BOSCH GKF 2600|Encapsuladora BOSCH GKF 2600]] | `17333005` | encapsuladora | 8/8 | 37 | ⬜ | **83%** |
| [[17332003 - Blisteadora#3 B1240 Uhlmann|Blisteadora#3 B1240 Uhlmann]] | `17332003` | blistera | 9/9 | 33 | ⬜ | **83%** |
| [[17333007 - Encapsuladora NJP 1200-2|Encapsuladora NJP 1200-2]] | `17333007` | encapsuladora | 3/8 | 29 | ✅ | **83%** |
| [[130378001 - Equipo Lecho Fluido Huttlin 400|Equipo Lecho Fluido Huttlin 400]] | `130378001` | recubridor | 3/6 | 22 | ✅ | **83%** |
| [[17332004 - Blisteadora#4 Integra320 Marchesini|Blisteadora#4 Integra320 Marchesini]] | `17332004` | blistera | 9/9 | 15 | ⬜ | **83%** |
| [[17332002 - Blisteadora#2 UPS300R Uhlmann|Blisteadora#2 UPS300R Uhlmann]] | `17332002` | blistera | 4/9 | 42 | ⬜ | **67%** |
| [[17332005 - Blisteadora#5 UPS300Rent|Blisteadora#5 UPS300Rent]] | `17332005` | blistera | 5/9 | 24 | ⬜ | **67%** |
| [[17365011 - Tableteadora Fette P2020-2|Tableteadora Fette P2020-2]] | `17365011` | tableteadora | 2/6 | 2 | ⬜ | **67%** |
| [[130378002 - Equipo Lecho Fluido HUTTLIN 600|Equipo Lecho Fluido HUTTLIN 600]] | `130378002` | recubridor | 2/6 | 0 | ✅ | **67%** |
| [[141328043 - Recubridor STE TP R400-0|Recubridor STE TP R400-0]] | `141328043` | tableteadora | 1/6 | 0 | ✅ | **67%** |
| [[75354001 - Planta de Agua|Planta de Agua]] | `75354001` | general | 5/5 | 0 | ✅ | **67%** |
| [[17334007 - Encelofanadora de Polvos Marzio R-120|Encelofanadora de Polvos Marzio R-120]] | `17334007` | ensobradora | 0/6 | 38 | ✅ | **50%** |
| [[122354002 - Planta de Agua # 3|Planta de Agua # 3]] | `122354002` | general | 0/5 | 37 | ✅ | **50%** |
| [[17333006 - Encapsuladora NJP-1200|Encapsuladora NJP-1200]] | `17333006` | encapsuladora | 0/8 | 26 | ✅ | **50%** |
| [[122354001 - Planta de Agua # 2|Planta de Agua # 2]] | `122354001` | general | 0/5 | 25 | ✅ | **50%** |
| [[17334009 - Encelofanadora Vertical CB550|Encelofanadora Vertical CB550]] | `17334009` | general | 0/5 | 16 | ✅ | **50%** |
| [[16372001 - Equipo Lecho Fluido Huttlin 40|Equipo Lecho Fluido Huttlin 40]] | `16372001` | recubridor | 0/6 | 6 | ✅ | **50%** |
| [[17304003 - Selladora Secadora de Capsulas Qcaps2|Selladora Secadora de Capsulas Qcaps2]] | `17304003` | general | 0/5 | 4 | ✅ | **50%** |
| [[17334004 - Envasadora para Linea de FAB-ENV Liquidos|Envasadora para Linea de FAB/ENV Liquidos]] | `17334004` | general | 0/5 | 4 | ✅ | **50%** |
| [[130310001 - Captador Polvo Huttlin Hdgc400|Captador Polvo Huttlin Hdgc400]] | `130310001` | recubridor | 0/6 | 3 | ✅ | **50%** |
| [[17304001 - Selladora Secadora de Capsulas Qcaps1|Selladora Secadora de Capsulas Qcaps1]] | `17304001` | general | 0/5 | 3 | ✅ | **50%** |
| [[17334008 - Encelofanadora para Liquidos en Sobre Stick Pack|Encelofanadora para Liquidos en Sobre Stick Pack]] | `17334008` | ensobradora | 0/6 | 3 | ✅ | **50%** |
| [[17304008 - Selladora Secadora de Capsulas Qcaps3|Selladora Secadora de Capsulas Qcaps3]] | `17304008` | general | 0/5 | 3 | ✅ | **50%** |
| [[130107001 - Monoblock 1 Huttlin 40|Monoblock 1 Huttlin 40]] | `130107001` | recubridor | 0/6 | 1 | ✅ | **50%** |
| [[17332009 - Blisteadora #7 MARCHESINI EVO MB451|Blisteadora #7 MARCHESINI EVO MB451]] | `17332009` | blistera | 4/9 | 0 | ⬜ | **50%** |
| [[5101001 - Bomba de Recirculación de Agua # 25|Bomba de Recirculación de Agua # 25]] | `5101001` | blistera | 1/9 | 0 | ⬜ | **50%** |
| [[17303007 - Tanque de Procesamiento de Jarabe # 2|Tanque de Procesamiento de Jarabe # 2]] | `17303007` | general | 2/5 | 0 | ⬜ | **50%** |
| [[Blíster 8 - Blíster 8|Blíster 8]] | `Blíster 8` | blistera | 9/9 | 0 | ⬜ | **50%** |
| [[Blíster 9 - Blíster 9|Blíster 9]] | `Blíster 9` | blistera | 9/9 | 0 | ⬜ | **50%** |
| [[17333009 - 17333009|17333009]] | `17333009` | general | 1/5 | 0 | ⬜ | **50%** |
| [[17365003 - Tableteadora Fette P1010|Tableteadora Fette P1010]] | `17365003` | tableteadora | 0/6 | 71 | ⬜ | **33%** |
| [[17334010 - Encelofanadora de Polvos Marzio R-120 # 2|Encelofanadora de Polvos Marzio R-120 # 2]] | `17334010` | ensobradora | 0/6 | 39 | ⬜ | **33%** |
| [[17334011 - Encelofanadora de Polvos Marzio R-120 # 3|Encelofanadora de Polvos Marzio R-120 # 3]] | `17334011` | ensobradora | 0/6 | 37 | ⬜ | **33%** |
| [[17334012 - Encelofanadora de Polvos Marzio R-120 # 4|Encelofanadora de Polvos Marzio R-120 # 4]] | `17334012` | ensobradora | 0/6 | 37 | ⬜ | **33%** |
