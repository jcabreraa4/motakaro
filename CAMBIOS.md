# Registro de cambios

Resumen de lo que se va cambiando y por qué. Orden: de más antiguo a más reciente. Horas en UTC.

## 2026-12-22

- **18:46** — Creada la rama `fix/tenant-isolation` para no tocar `main`. Objetivo: cerrar dos fallos de aislamiento entre clientes.
- **18:46** — En curso (Opus): arreglar en el backend que (1) un cliente pueda abrir, editar o borrar documentos y archivos ocultos si conoce su ID, y (2) pueda registrar como propio un archivo de otra organización. Primero tests que reproducen el fallo y después el arreglo.
- **18:49** — Hecho y revisado. Los clientes ya no pueden leer, editar, borrar ni sincronizar documentos o archivos ocultos. Motivo: solo se comprobaba la organización, no `clientVisible`.
- **18:49** — Hecho y revisado. El servidor genera las claves de archivo con el prefijo de la organización, rechaza las ajenas y no permite registrar dos veces la misma (tampoco a admins). Motivo: un cliente podía apropiarse de un archivo de otra organización. Nuevo índice `by_key`.
- **18:49** — 25 tests pasan y `tsc` no da errores. Sin commit ni despliegue. No hace falta revisar datos existentes: el proyecto está en desarrollo y nadie más ha accedido.
- **18:54** — Hecho (Sonnet) y revisado. `runConvex()` crea un cliente Convex por petición en admins y clients. Motivo: se compartía uno y una petición podía usar el token de otra.
- **19:04** — Hecho. El chatbot valida los mensajes y limita su tamaño y la respuesta; solo admite adjuntos de imagen y PDF. Motivo: coste sin control.
- **19:10** — Hecho y revisado. Multimedia admite imagen, vídeo, audio y PDF, máximo 200 MB; los diálogos ya no se quedan cargando si algo falla. Se descartaron el cupo de subidas, la limpieza automática en R2 y el secreto del rate limiter: excesivos para clientes de pago y equipos de confianza.
- **19:19** — Hecho (Opus) y revisado. Al subir hay un interruptor público/privado, privado por defecto, y barra de progreso. Se admite cualquier archivo salvo HTML, hasta 2 GB, con botón de descarga para lo que no se previsualiza. Motivo: servicio premium, los clientes necesitan compartir de todo sin que quede abierto por enlace. Los enlaces privados duran hasta 24 h. 38 tests pasan. Sin commit; falta configurar CORS en R2 y probar en navegador.
- **19:38** — Hecho (Sonnet) y revisado. CI: las apps se suben a Vercel sin publicar, luego Convex y Trigger, y al final `vercel promote`; si falla un build, producción no cambia. Los tests corren también en pull requests y el lint ya puede fallar. Sin commit; falta probarlo con un despliegue real.
- **19:46** — Hecho (Sonnet) y revisado, a raíz de la revisión de Greptile en el PR #16: el chatbot reenviaba los adjuntos antiguos y rechazaba los siguientes. Ahora conserva los más recientes que caben y recorta el historial viejo.
