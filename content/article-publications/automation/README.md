# Constancia de origen del artículo diario

La única tarea editorial programada debe incluir `YYYY-MM-DD.json` en su commit editorial, con la fecha local Europe/Madrid y el slug real, por ejemplo:

```json
{"schema":1,"origin":"daily-automation","date":"2026-12-29","slug":"ejemplo-slug"}
```

La constancia declara el origen previsto y no sustituye la verificación pública: el vigilante exige la URL exacta en el listado, la fecha de publicación y la página canónica. No crear constancia para artículos excepcionales/manuales ni recuperar entradas históricas para simular una ejecución. No almacenar datos clínicos, credenciales, prompts ni identificadores privados. Si hay un bloqueo, el monitor externo informa de que no se ha verificado el artículo diario; no publica ni cambia el CMS.
