# Publicador editorial Instagram (fase 1, no desplegado)

Worker independiente del sitio público y de las herramientas clínicas. No usa Metricool. Por defecto está desactivado; no expone endpoint público.

## Antes de activar
1. Crear una app en https://developers.facebook.com/apps/ con Instagram API with Instagram Login. Vincular exclusivamente la cuenta profesional propia, conceder permisos de lectura básica y publicación de contenido según los nombres vigentes del panel de Meta (consultar la documentación oficial). Comprobar roles, acceso estándar/avanzado y requisitos de revisión aplicables.
2. Obtener token de larga duración por el flujo oficial y verificar ID y nombre de usuario. Guardar credenciales solo como secretos del Worker; nunca en GitHub ni en el chat. Implementar renovación segura y alerta de caducidad antes de activar. No dar permisos de mensajes, comentarios o publicidad.
3. Crear un proyecto Supabase dedicado a contenidos, sin datos de pacientes. Revisar y aplicar queue.sql; comprobar RLS y grants; confirmar Data API. Configurar una ubicación exclusivamente editorial con URLs HTTPS públicas estables, JPEG individuales, contenido y tamaño correctos. No usar el almacenamiento clínico.
4. Configurar IG_API_VERSION según la versión admitida por la app, IG_USER_ID, SUPABASE_URL, MEDIA_PREFIX (URL HTTPS terminada en /, limitada a la carpeta editorial), IG_ACCESS_TOKEN y SUPABASE_SERVICE_ROLE_KEY. Mantener PUBLISH_ENABLED=false. No reutilizar el Worker de la web ni cambiar su cron.
5. Conectar productor editorial: guardar imágenes reales, verificar identidad, composición, ortografía, evidencia, originalidad, derechos y requisitos de etiquetado de IA; registrar los ocho quality_checks explícitos y crear una entrada con clave editorial única y horario UTC (convertir desde Europe/Madrid). El control de IA es requisito previo; no presupone que una etiqueta en caption satisfaga las obligaciones de Meta. No hay automatización de esta entrada ni subida de imágenes aún.
6. Ejecutar node --test worker.test.mjs. Verificar acceso en modo lectura y realizar prueba de extremo a extremo con material de prueba autorizado y una cuenta de prueba. Verificar publicación y enlace real. Revisar concurrencia, límites y errores de Meta; probar pérdida de conexión tras media_publish. No activar producción antes de superar pruebas.
7. Incorporar alertas, renovación de credenciales, supervisión y panel editorial (pendientes). Activar PUBLISH_ENABLED=true únicamente tras completar los pasos y confirmar autorización.

## Seguridad
Un máximo de una pieza por ejecución programada. El estado se cambia con una actualización condicional para impedir dos ejecuciones de la misma fila. Nunca reintentar media_publish automáticamente; revisar el ID de contenedor y publicaciones recientes si queda needs_review, publishing o published_unverified. No reencolar hasta confirmar que no existe el post. Las entradas con más de 12 h de retraso se bloquean. Para detener publicaciones, desactivar PUBLISH_ENABLED. Los errores se registran sin cuerpos de respuesta ni tokens. La verificación del enlace es vía API; comprobar también publicación visible según el tipo de cuenta.

Fase 1 solo admite fotografías y carruseles de 2–10 imágenes (JPEG); vídeo, estadísticas, panel, carga automática y OAuth completo quedan pendientes. No modificar la tarea editorial actual hasta que la publicación de prueba y transferencia de archivos estén verificadas.

Documentación: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/ y https://www.postman.com/meta/instagram/overview.
