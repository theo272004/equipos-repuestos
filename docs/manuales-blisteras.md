# Manuales pendientes de las blisteras

**La Blister 5 ya se puede pedir: los registros la identifican como Uhlmann UPS300.** Para la Blister 8 hay una pista de Uhlmann. La GB100 y la Blister 9 siguen sin marca. En las cuatro falta leer la placa: las fichas de la [aplicación](https://theo272004.github.io/equipos-repuestos/) tienen marca y fabricante «Por registrar».

## Dónde pedir el manual de formado y sellado

| Equipo y ficha | Marca y modelo según la ficha | Fabricante | Página oficial | Contacto público de servicio | Dato de placa que pide el fabricante |
|---|---|---|---|---|---|
| GB100 · 17332006 | Marca por confirmar. La ficha dice «Blisteadora GB100». | por confirmar | por confirmar | por confirmar | por confirmar |
| Blister 5 · 17332005 | Uhlmann UPS300, según el centro de costo CM y los repuestos. Falta verlo en la placa. | Uhlmann | [Sitio oficial](https://www.uhlmann.de/es) | [Consultas sobre productos y servicios](https://www.uhlmann.de/es/contact#section-0) | por confirmar |
| Blister 8 · ficha provisional | Posible Uhlmann, según dos reportes de turno. Modelo por confirmar. | Uhlmann, por confirmar | Si la placa lo confirma, la misma de la Blister 5 | Si la placa lo confirma, el mismo de la Blister 5 | por confirmar |
| Blister 9 · Sede 4 | Marca y modelo por confirmar. El campo de modelo dice «Blister 9». | por confirmar | por confirmar | por confirmar | por confirmar |

### Qué debe comprobarse antes de contactar a servicio

- **GB100.** Buscar la ficha por el código 17332006 y cotejar la inscripción completa con la placa. El código interno no identifica el número de serie. Pista sin confirmar: en compras aparece otra máquina de nombre parecido, la GB190, de la marca MEPREC ([noticia de Corferias](https://corferias.com/en/noticia/4778/en)). No hay ningún dato que diga que la GB100 también lo sea.
- **Blister 5.** Compras y causaciones la registran en el centro de costo «CM - BLISTEADO 5 ULHMANN UPS300», y sus rodamientos lineales dicen «UHLMANN300». Falta leer en la placa el modelo completo. La Blister 2 (17332002, UPS300R Uhlmann) comparte con ella 7 códigos de repuesto: si aparece el manual de una, puede servir de orientación, no de reemplazo. La [página de servicio de Uhlmann](https://www.uhlmann.de/es/service/customer-service-at-a-glance) remite al formulario enlazado arriba. Queda por confirmar qué dato de placa exige para entregar el manual.
- **Blister 8.** Buscar «Blíster 8» por nombre. En la aplicación, el alias «BLIS-008» corresponde a otra ficha. No usar ese alias para asignarle marca o modelo. Los reportes del 27/11/2026 y del 01/12/2026 la llaman «Uhlmann blíster 8»: es una buena pista, pero falta verla en la placa.
- **Blister 9.** Buscar «Blister 9» en Sede 4. El número de la máquina en planta no basta para escoger el manual.

## Cómo cerrar la solicitud

1. Como preparación, transcribir en el registro interno el fabricante, el modelo completo, el número de serie y el año si aparecen en la placa. Mantener la serie y cualquier imagen de la placa fuera de este repositorio público.
2. Tras confirmar el fabricante, localizar su canal oficial de servicio y comprobar qué identificador solicita. Registrar el nombre del campo solicitado, sin publicar su valor.
3. Pedir la edición que corresponda a la máquina y confirmar que incluya formado y sellado. Si la identificación sigue incompleta, dejar la solicitud por confirmar. No trasladar los ajustes de la Blister 3.

**Texto sugerido para el primer contacto**

> Necesitamos el manual de operación y mantenimiento de una blistera, con los apartados de formado y sellado. ¿Qué datos de la placa necesitan para identificar la edición correcta? ¿Por qué canal oficial podemos enviarles esos datos y solicitar el manual en español?

## Trazabilidad

Se revisaron las fichas de la aplicación en la revisión `6fe76de` de `master`. Los nombres de GB100 y Blister 5 proceden de `assets/equipos.js`. La ficha provisional de Blister 8 y la distinción de alias están en `assets/js/identidad-mtto.js`. El centro de costo de la Blister 5 está en `assets/js/causa-codes.js` y `assets/js/compras-data.js`. Los dos reportes de la Blister 8 son H20261127-2620 y H20261201-2764 de `assets/js/mtto-data.js`. Blister 9 procede del catálogo de `assets/js/mtto-data.js`. La aplicación arma estas fichas en `assets/js/machines-data.js`.
