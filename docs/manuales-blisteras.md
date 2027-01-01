# Manuales pendientes de las blisteras

**Primero hay que identificar cada máquina por su placa.** En las cuatro fichas de la [aplicación](https://theo272004.github.io/equipos-repuestos/) los campos de marca y fabricante figuran como «Por registrar». Las denominaciones GB100 y UPS300Rent sirven para localizar las fichas. El modelo exacto de placa sigue por confirmar.

## Dónde pedir el manual de formado y sellado

| Equipo y ficha | Marca y modelo según la ficha | Fabricante | Página oficial | Contacto público de servicio | Dato de placa que pide el fabricante |
|---|---|---|---|---|---|
| GB100 · 17332006 | Marca por confirmar. La ficha dice «Blisteadora GB100». | por confirmar | por confirmar | por confirmar | por confirmar |
| Blister 5 · 17332005 | Marca por confirmar. La ficha dice «Blisteadora#5 UPS300Rent». | por confirmar | Si la placa confirma Uhlmann, [sitio oficial](https://www.uhlmann.de/es) | Solo en ese caso, [consultas sobre productos y servicios](https://www.uhlmann.de/es/contact#section-0) | por confirmar |
| Blister 8 · ficha provisional | Marca y modelo por confirmar. La ficha dice «Blíster 8». | por confirmar | por confirmar | por confirmar | por confirmar |
| Blister 9 · Sede 4 | Marca y modelo por confirmar. El campo de modelo dice «Blister 9». | por confirmar | por confirmar | por confirmar | por confirmar |

### Qué debe comprobarse antes de contactar a servicio

- **GB100.** Buscar la ficha por el código 17332006 y cotejar la inscripción completa con la placa. El código interno no identifica el número de serie.
- **Blister 5.** La lista de repuestos de la ficha menciona «UHLMANN300» en la descripción de unos rodamientos lineales. Eso explica la pista de Uhlmann. Falta comprobar en la placa quién fabricó la máquina y cómo figura el modelo. La [página de servicio de Uhlmann](https://www.uhlmann.de/es/service/customer-service-at-a-glance) remite al formulario enlazado arriba. Queda por confirmar qué dato de placa exige para entregar el manual.
- **Blister 8.** Buscar «Blíster 8» por nombre. En la aplicación, el alias «BLIS-008» corresponde a otra ficha. No usar ese alias para asignarle marca o modelo.
- **Blister 9.** Buscar «Blister 9» en Sede 4. El número de la máquina en planta no basta para escoger el manual.

## Cómo cerrar la solicitud

1. Como preparación, transcribir en el registro interno el fabricante, el modelo completo, el número de serie y el año si aparecen en la placa. Mantener la serie y cualquier imagen de la placa fuera de este repositorio público.
2. Tras confirmar el fabricante, localizar su canal oficial de servicio y comprobar qué identificador solicita. Registrar el nombre del campo solicitado, sin publicar su valor.
3. Pedir la edición que corresponda a la máquina y confirmar que incluya formado y sellado. Si la identificación sigue incompleta, dejar la solicitud por confirmar. No trasladar los ajustes de la Blister 3.

**Texto sugerido para el primer contacto**

> Necesitamos el manual de operación y mantenimiento de una blistera, con los apartados de formado y sellado. ¿Qué datos de la placa necesitan para identificar la edición correcta? ¿Por qué canal oficial podemos enviarles esos datos y solicitar el manual en español?

## Trazabilidad

Se revisaron las fichas de la aplicación en la revisión `6fe76de` de `master`. Los nombres de GB100 y Blister 5 proceden de `assets/equipos.js`. La ficha provisional de Blister 8 y la distinción de alias están en `assets/js/identidad-mtto.js`. Blister 9 procede del catálogo de `assets/js/mtto-data.js`. La aplicación arma estas fichas en `assets/js/machines-data.js`.
