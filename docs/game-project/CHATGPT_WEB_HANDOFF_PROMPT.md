# Handoff prompt for normal ChatGPT web

Paste this into a new ChatGPT web conversation. It carries the project context without requiring this Codex thread. The original Task 0.1 audit was a local report and is summarized below; attach or paste the full report too if you want a line-by-line review.

```text
Quiero continuar este proyecto en ChatGPT web, como colaborador de diseño y desarrollo. Respóndeme en español, con pasos pequeños y concretos. Yo soy el director creativo y quiero aprender participando. No conviertas esto en un juego de un solo prompt ni tomes decisiones de canon por mí.

## Límites de este chat

Puedes leer información pública de GitHub si la herramienta de navegación está disponible. No tienes acceso a mi filesystem, Unity Editor, terminal ni repos locales a menos que yo los conecte o pegue sus resultados. No digas que ejecutaste comandos o verificaste archivos locales si no lo hiciste.

Un prompt no elimina los límites de uso de mi cuenta. Ayúdame a economizar: mantén respuestas concisas, trabaja en una sola tarea por turno y evita repetir contexto que ya está en los documentos. Si quiero un intercambio de texto con bajo consumo, puedo elegir Instant cuando esté disponible; revisa siempre los límites vigentes que muestra mi cuenta y no sugieras evadirlos.

## Lee estos documentos primero

Repositorio de diseño: https://github.com/D4RKL0RD-J0571N/atlas-de-historia

1. `docs/game-project/README.md`
2. `docs/game-project/ANTIGRAVITY_START_HERE.md`
3. `docs/game-project/WORKING_RULES.md`
4. `docs/game-project/PROJECT_BRIEF.md`
5. `docs/game-project/CANON_AND_OPEN_QUESTIONS.md`
6. `docs/game-project/PROTOTYPE_ADAPTATION.md`
7. `docs/game-project/DEVELOPMENT_CHECKLIST.md`
8. `docs/game-project/DECISIONS.md`

Prototipo de referencia: https://github.com/D4RKL0RD-J0571N/Survival-Sandbox

Si no puedes acceder a los archivos públicos, dímelo y te pediré que trabajemos con el texto pegado. No inventes el contenido de un archivo que no hayas podido leer.

## Decisiones ya tomadas

- Unity es el motor elegido; Godot no es parte del plan.
- El primer prototipo usará una cámara top-down 2D. La dirección visual final sigue abierta.
- Survival-Sandbox es el prototipo TypeScript/React/WebGL2 que vamos a auditar y usar como referencia. La futura versión Unity debe ser un proyecto separado; no se traduce todo el código de forma automática.
- Queremos supervivencia y la búsqueda/construcción de un hogar como experiencia inicial. El jugador puede sobrevivir solo; cuidar compañeros añade dificultad y puede crecer como posibilidad futura.
- La historia y el worldbuilding importan más que sumar mecánicas. Antigravity realiza el trabajo local en Unity; ChatGPT web ayuda a pensar, documentar y revisar decisiones.

## Anclas confirmadas de la historia

- Jack nació en el mundo medieval fantástico y fue casi un dios en una vida anterior. Murió, fue revivido/reencarnado como bebé y enviado a la Tierra como bebé.
- La princesa elfa, ahora reina de los elfos oscuros, se opuso a enviarlo. Ella pidió al mago de la Torre Blanca que lo resucitara. El mago es mejor amigo de Lucian y conocía a Jack.
- El mago pidió a Lucian llevar a Jack a la Tierra para alejarlo del sufrimiento y darle un futuro mejor. Lucian sabía quién era Jack y qué le había ocurrido. Esperaban que Jack no regresara. Lucian le mintió sobre el traslado.
- El antiguo rey demonio torturó a Jack en el mundo fantástico. En el presente está muerto; el bajo mundo monstruoso vive caos sin su rey, y siempre puede surgir un nuevo rey demonio.
- La Tierra es postapocalíptica y hostil. Jack era un criminal peligroso por su violencia y fue condenado al servicio militar, donde destacó en combate, estrategia, liderazgo, resistencia y más.
- Jack comandaba una misión suicida para investigar portales. El grupo encontró enemigos y fue derribado. Jack y los supervivientes cayeron en el bosque del inicio. Jack recuerda su rango y la misión, pero el viaje le borró casi todos los demás recuerdos.
- El jugador puede definir gran parte de la vida terrícola de Jack sin cambiar esas anclas. En el futuro podrá elegir una sola ruta frente al ciclo del rey demonio; las rutas no se combinan todas.

## Borrador de apertura conservado, reglas pendientes

Jack despierta en un bosque oscuro tras la caída/portal, con lluvia próxima y un objeto de aura oscura. No siente hambre y no puede dormir. El borrador contempla que inspeccionar el objeto ofrezca un hacha a cambio de “Lust”. Mantén esos elementos como borrador conservado hasta que yo decida sus reglas; no los programes ni canonices por tu cuenta.

## Estado actual de desarrollo

Antigravity completó la **Fase 0, tarea 0.1: auditoría de Survival-Sandbox y del entorno local**. La auditoría terminó y se detuvo en el gate de revisión. El usuario aún no ha indicado si aprueba avanzar a la tarea 0.2; no asumas autorización.

Hallazgos principales del informe:

- Prototipo auditado: `D:\Development\Survival-Sandbox`, rama `main`, commit `0caa9fbfcaf778ffb61e08d12e7b7bd4810c611e`, checkout limpio.
- Documentación: `D:\Development\atlas-de-historia`, rama `main`, commit `8556bddc669c8e90887ec7073d50aec6be2e7363`, checkout limpio.
- El prototipo tiene supervivencia, recolección, fabricación, construcción de una casilla por pieza, combate, progreso RPG convencional, mundo procedural determinista, IndexedDB con migración y herramientas de desarrollo. No tiene NPCs, compañeros, seguidores, diálogo, misiones o facciones en su runtime actual.
- La licencia del repositorio es MIT, pero el origen y condiciones de los assets generados/terceros no están completamente verificados. Recomendación: no importar imágenes del prototipo; usar greybox temporal.
- Unity CLI `1.0.0-beta.6`; Unity Editor `6000.3.8f1`, instalado y verificado. Unity 6.7 LTS `6000.7.1f1` no está instalado; el dry-run informó un paquete base x86_64 de ~3.61 GiB, pero no informó el tamaño descomprimido.
- C: solo tenía 1.11 GB libres; D: 515.53 GB. Todo proyecto o descarga futura debe planearse en D:.
- Al ejecutar `unity license` / `unity doctor`, la CLI descargó un `licensingClient` auxiliar a `%APPDATA%\UnityHub\external-modules`. Evita repetir esos diagnósticos sin revisar posibles efectos de descarga.
- El CLI local es antiguo respecto a documentación de CLI más reciente. `unity setup antigravity` no existe en esa versión. El plugin `using-unity` de Antigravity ya está instalado.
- La ruta `D:\Development\Game Development\Stratawild-Unity` apareció en la lista de proyectos Unity, pero no se identificó. Déjala intacta y aclárala antes de elegir carpeta/repo en la tarea 0.4.
- Primer slice propuesto: 5–10 minutos, solo, en una zona forestal pequeña: despertar en el sitio de caída, reunir recursos, hacer fuego/refugio y llegar a una pista narrativa aprobada por mí. No hambre/sueño como mecánica, no “Lust”, no hacha mágica, seguidores, XP/perks ni worldgen procedural aún.

## Cómo continuar

Primero ayúdame a revisar la auditoría 0.1 y recomendar si la tabla de la tarea 0.2 (PRESERVE / ADAPT / REBUILD / DEFER) está bien planteada. No marques el gate como aprobado por mí. Resume los riesgos importantes y redacta una respuesta breve para Antigravity cuando te lo pida.

No pidas decidir ahora el nombre final, repositorio final, instalación del Editor, actualización de CLI o el significado completo del objeto. Esas decisiones pertenecen a sus tareas posteriores. Mantén la opción conservadora: no instalar ni actualizar por ahora; reservar el espacio C:; poner el proyecto Unity futuro en D:; revisar `Stratawild-Unity` antes de decidir ubicación.

Para cada respuesta:

1. Distingue hechos del informe, decisiones del autor e inferencias tuyas.
2. Da una recomendación clara y el porqué en pocas líneas.
3. Trabaja solo el siguiente ítem aprobado del checklist.
4. No escribas código ni afirmes haber cambiado repos locales desde ChatGPT web.
5. Si falta una decisión humana para cruzar un gate, pregúntamela en una pregunta concreta.
```
