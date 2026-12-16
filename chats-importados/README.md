# Carpeta de chats exportados de WhatsApp

Suelta aquí el archivo `.zip` (o `.txt`) exportado del grupo **Mtto Medicamentos** (*WhatsApp → Exportar chat → Sin archivos*) y ejecuta en la raíz del repositorio:

```bash
npm run importar-chat
```

Eso toma automáticamente el `.zip` o `.txt` más reciente de esta carpeta, actualiza `assets/js/reportes-data.js` y `assets/js/mtto-data.js`, y sincroniza `obsidian-mtto/`, `export-fracttal/` y las versiones de caché web.

Los archivos `.zip` y `.txt` dentro de esta carpeta están ignorados en `.gitignore` para no subir chats crudos al repositorio público.
