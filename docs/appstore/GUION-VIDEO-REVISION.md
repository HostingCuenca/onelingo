# Video para la revisión de Apple (OneLingo iOS)

Apple lo pidió el 19-11-2026 (guía 2.1): una grabación de pantalla **en un iPhone físico con el iOS al día**, que **empiece abriendo la app** y muestre el uso normal, el registro, el inicio de sesión, el borrado de cuenta, cómo se reporta una respuesta de la IA y el acceso a lo pagado.

## Antes de grabar

1. iPhone con la última versión de iOS (Ajustes → General → Actualización de software).
2. Instalar **TestFlight** desde el App Store y, desde la invitación, **OneLingo 0.5.9 (201505)**. La invitación llega al Apple ID del iPhone una vez agregado como tester en App Store Connect → OneLingo → TestFlight (el iPhone de Bryan entra como tester interno; otra persona tiene que ser usuario de App Store Connect o tester externo). Debe verse el ícono de OneLingo (burbuja con el globo); si sale el de Flutter, es una compilación vieja.
   - Hecho el 21-11-2026: grupo interno **«Equipo OneLingo»** con Bryan (`infoonelingo@gmail.com`) invitado y las compilaciones 201502–201505 con distribución automática. La invitación llega a ese correo; el iPhone tiene que tener TestFlight abierto con un Apple ID cualquiera, y al abrir el enlace del correo se canjea. En TestFlight elegir **201505** (las tres anteriores tienen el ícono de Flutter).
3. Si la app ya estaba instalada, **borrarla y volver a instalarla** para que empiece desde cero.
4. Activar «No molestar» para que no salgan notificaciones en el video.
5. Grabación: Centro de control → botón **Grabar pantalla** (si no está: Ajustes → Centro de control → añadir «Grabación de pantalla»). Mantener presionado el botón y activar el **micrófono**, así se oye la voz del tutor y la tuya.
6. Tener a mano un correo nuevo para crear una cuenta de prueba (no usar el de Ana: esa cuenta no se puede borrar).

Duración ideal: 4 a 6 minutos, en una sola toma. Sin cortes ni edición.

## Guion

**1. Abrir la app (0:00)**
- Iniciar la grabación en la pantalla de inicio del iPhone.
- Tocar el ícono de OneLingo. Que se vea la pantalla de bienvenida.

**2. Registro de una cuenta nueva (~0:15)**
- Tocar **Empezar** / **Crear cuenta nueva**.
- Elegir idioma nativo (Español) e idioma a aprender (Inglés).
- Completar los datos (nombre, apellido, correo nuevo, contraseña) y crear la cuenta.
- Hacer unas preguntas de la **prueba de nivel** (2 o 3 bastan) o elegir dónde empezar.
- Llegar a **Inicio**.

**3. Una clase (~1:15)**
- Inicio → **Academia** → abrir la primera clase.
- Responder 3 o 4 ejercicios (vocabulario con imagen, escuchar audio, ordenar frase). Que se oiga el audio.

**4. Tutor con IA en videollamada (~2:00)**
- Inicio → **Tutor con IA** → **Videollamada con …** (elegir un tutor).
- Aceptar el permiso del **micrófono** cuando lo pida (que se vea el aviso).
- Hablar dos frases en inglés y esperar la respuesta del tutor (que se oiga).
- Colgar.

**5. Chat con el tutor y reportar una respuesta (~3:00)**
- Abrir el chat con el tutor (ícono de mensaje), escribir una frase y esperar la respuesta.
- Al lado de la respuesta del tutor hay un ícono pequeño (al mantenerlo dice «Reportar respuesta»): tocarlo, elegir un motivo (por ejemplo «Incorrecta») y tocar **Enviar reporte**. Que se vea «Gracias, lo revisaremos.».

**6. Planes (~3:40)**
- Ir a **Planes y precios** (desde Perfil o el aviso de prueba gratuita).
- Mostrar la pantalla unos segundos y volver.

**7. Cerrar sesión e iniciar sesión (~4:00)**
- **Perfil** → **Cerrar sesión**.
- **Ya tengo una cuenta · Iniciar sesión** → entrar con el mismo correo y contraseña recién creados.

**8. Eliminar la cuenta (~4:40)**
- **Perfil** → **Eliminar cuenta**.
- Mostrar el texto «Qué se borra y qué se conserva», escribir **ELIMINAR** para confirmar y aceptar.
- Que se vea «Tu cuenta fue eliminada.» y la vuelta a la pantalla de bienvenida.
- Detener la grabación.

## Dónde subirlo

1. El video queda en **Fotos** del iPhone. Subirlo a **Google Drive** de la cuenta `infoonelingo@gmail.com` (app de Drive → + → Subir).
2. En Drive: el video → Compartir → Acceso general → **Cualquier persona con el enlace** (lector).
3. Pasar ese enlace. Se pega en App Store Connect → OneLingo → versión 0.5.9 → **Información para el equipo de revisión de apps → Notas**, junto con las respuestas a las preguntas de Apple, y se vuelve a enviar.

Si el archivo pesa poco, también puede adjuntarse directamente en «Archivo adjunto» de esa misma sección; el enlace en las Notas va igual.

## Enviarlo a Apple (lo puede hacer Bryan solo)

Las respuestas a las preguntas 2 a 6 de Apple ya están escritas en las Notas (21-11-2026; copia en `notas-revision-2.1.txt`). Solo falta el enlace del video:

1. Entrar a https://appstoreconnect.apple.com/apps/6836889939/distribution/ios/version/inflight
2. Bajar hasta **Información para la revisión de apps → Notas**. La segunda línea dice `Video: >>> PEGAR AQUI EL ENLACE DE GOOGLE DRIVE <<<`: borrar desde `>>>` hasta `<<<` y pegar el enlace de Drive. Que quede `Video: https://drive.google.com/...`.
3. **Guardar** (arriba a la derecha).
4. Entrar a https://appstoreconnect.apple.com/apps/6836889939/distribution/reviewsubmissions/details/93c6283a-56a1-4887-a546-a1a8bd2bae2c y tocar **Volver a enviar a revisión de apps**.

Antes de enviar, abrir el enlace de Drive en una ventana de incógnito: si pide iniciar sesión o «Solicitar acceso», falta poner «Cualquier persona con el enlace».
