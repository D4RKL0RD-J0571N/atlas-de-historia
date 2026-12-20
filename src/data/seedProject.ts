import { AtlasProjectState } from '../types/atlas';

const SEED_TIME = '2026-12-20T12:00:00.000Z';

const ORIGINAL_DRAFT_TEXT = `History
Introduction
For many years, the inhabitants of the earth have been in trouble due to the scarcity of resources such as carbon (CO2), charcoal, titanium, iron and oil. There is still some hope for the few surviving living things on earth. Because some people have found a mysterious planet, not too different from the earth, there are a lot of resources and ores that haven’t been exploited.
Would that be the exit that would give salvation to the earth? or there is no salvation for the earth and that must be the end of the planet that has been home to so many generations.
Well, those are not the problems of the people of the new found planet.

Prologue
I prefer to tell you the story of a great man, who has lost everything, and has been through a lot. He lost his family and everything that he would have long ago when he was just a child, but even if he didn't want to continue his life, he was destined to live. He was very different from the other children and that would be seen by someone who would become his mentor, Lucian.
Lucian was a monk a long time ago, but some people exiled him and turned their backs on him, then he became a hermit until he met Jack. Lucian cared for him and taught him everything he knew until he was able to stand on his own. They lived in a snowy desert until Jack have the old to start school the time pass until he starts the college and found that they can’t still live just from whatever they found to eat, so he joins the navy for some years until he got promoted and becomes a general, until something happens...
Portals opened up everywhere, people wavered as to what it was or what it could mean... Meanwhile one night Lucian and Jack had a dream... On the day the monsters finally invade Earth, thousands of civilians are trapped on the battlefield... Jack's team is inside one of their ships surrounded by enemies... So, they fall off the ship and end up in a forest near some kind of town.

Chapter I — Arrival in the forest
Jack and his squad land in a heavy-aired endless forest. On the distant horizon stands a tall white tower, like bone. Beyond the forest lies a meadow and a small carefree town. While camping for two days, a moss-covered 10-foot tree-like creature attacks and kills Jack's squad. Jack buries them, takes their dog tags, and prepares to head toward the town alone.

Chapter II — The road and the caravan
Jack learns the tree-like beings ignore him if he makes no loud noise and cuts no trees. Observing reactive plants and peaceful wildlife, he reaches a road, follows a reptile-drawn carriage, and stops bandits trying to rob and kidnap two young women and a small girl. Unable to share a language, they communicate by gestures. On the way to town, one of the women hands him a small red flower, moving him deeply.

Chapter III — Reaching the village
Jack arrives at the village with the women and the girl, attracting suspicious looks, and follows them to a building resembling an inn.`;

export function createSeedProject(): AtlasProjectState {
  return {
    schemaVersion: 1,
    meta: {
      title: 'Crónica de los Mundos (Proyecto sin título definitivo)',
      subtitle: 'Fantasía y ciencia ficción · Reescritura desde cero',
      summary:
        'Una Tierra en crisis de recursos descubre un planeta misterioso sin explotar. Mientras tanto, la vida de Jack —criado por Lucian tras ser llevado desde un mundo fantástico sin su consentimiento— queda atrapada cuando se abren portales y estalla una invasión que lo devuelve, ya como líder militar, a los bosques de ese otro mundo.',
      currentFocus:
        'Definir las bases del canon inicial: relación entre [el planeta descubierto] y [el mundo fantástico], pasado de Lucian y punto de inicio de la narración.',
      narrativeVoiceNotes:
        'Conservar la voz directa, cercana y emocional de la perspectiva de Jack. Permitir que el pasado de Jack y la situación de la Tierra se revelen de forma gradual sin confundir lo que desconoce quien lee con lo que sabe Jack.',
      updatedAt: SEED_TIME,
    },
    tasks: [
      {
        id: 'task-lucian-past',
        title: 'Conciliar el pasado de Lucian',
        objective:
          'Decidir cómo encaja su vida como guerrero viajero entre mundos con las notas anteriores donde aparece como monje exiliado y ermitaño en [el desierto nevado].',
        status: 'en_curso',
        linkedRefs: [
          { section: 'archivo', id: 'ent-lucian', label: 'Lucian' },
          { section: 'cronologia', id: 'ev-abduction', label: 'Traslado de Jack a la Tierra' },
        ],
        createdAt: SEED_TIME,
      },
      {
        id: 'task-worlds-link',
        title: 'Definir la relación entre los mundos',
        objective:
          'Determinar si [el planeta descubierto] y [el mundo fantástico] son el mismo lugar, mundos conectados por portales o lugares distintos.',
        status: 'pendiente',
        linkedRefs: [
          { section: 'archivo', id: 'ent-planet', label: '[El planeta descubierto]' },
          { section: 'archivo', id: 'ent-fantasy-world', label: '[El mundo fantástico]' },
          { section: 'archivo', id: 'ent-portals', label: 'Los portales' },
        ],
        createdAt: SEED_TIME,
      },
      {
        id: 'task-story-opening',
        title: 'Elegir el punto de inicio de la historia',
        objective:
          'Decidir si la nueva versión comienza en la Tierra, durante la invasión o directamente al caer en [el bosque], y delimitar qué sabe Jack en ese momento.',
        status: 'pendiente',
        linkedRefs: [
          { section: 'historia', id: 'part-intro', label: 'Introducción' },
          { section: 'historia', id: 'part-ch1', label: 'Capítulo I' },
        ],
        createdAt: SEED_TIME,
      },
      {
        id: 'task-jack-origin',
        title: 'Evaluar el posible origen noble de Jack',
        objective:
          'Decidir si Jack es hijo de un rey o de una persona noble en [el mundo fantástico] y cómo se conecta eso con la decisión de Lucian.',
        status: 'pendiente',
        linkedRefs: [
          { section: 'archivo', id: 'ent-jack', label: 'Jack' },
        ],
        createdAt: SEED_TIME,
      },
    ],
    storyParts: [
      {
        id: 'part-intro',
        order: 1,
        title: 'Introducción',
        kindLabel: 'Introducción',
        purpose:
          'Presentar el estado crítico de la Tierra y el descubrimiento de [el planeta descubierto], o decidir si esta información pasa a revelarse más adelante.',
        summary:
          'La Tierra sufre escasez de recursos (carbono/CO₂, carbón, titanio, hierro y petróleo). La humanidad detecta un planeta similar aún sin explotar.',
        keyEvents: [
          'Crisis prolongada de recursos en la Tierra',
          'Descubrimiento de [el planeta descubierto]',
        ],
        involvedEntityIds: ['ent-earth', 'ent-planet'],
        characterKnowledge: [],
        readerKnowledge:
          'En el borrador previo, quien lee conoce primero la crisis de la Tierra. En la reescritura, está pendiente decidir si comenzamos sin mostrar todavía la Tierra.',
        openQuestions: [
          '¿Conviene mantener esta introducción al inicio o revelar la crisis de la Tierra de forma gradual?',
          '¿Por qué el carbono/CO₂ figura entre los recursos escasos?',
        ],
        drafts: [
          {
            id: 'draft-intro-ref',
            title: 'Texto original de referencia (sin modificar)',
            content:
              'For many years, the inhabitants of the earth have been in trouble due to the scarcity of resources such as carbon (CO2), charcoal, titanium, iron and oil. There is still some hope for the few surviving living things on earth. Because some people have found a mysterious planet, not too different from the earth, there are a lot of resources and ores that haven’t been exploited.',
            updatedAt: SEED_TIME,
            isReferenceOriginal: true,
            notes: 'Conservado intacto del borrador anterior como material de consulta.',
          },
          {
            id: 'draft-intro-v1',
            title: 'Borrador de trabajo (reescritura)',
            content: '',
            updatedAt: SEED_TIME,
            notes: 'Espacio limpio para probar una nueva apertura en español si decides conservar esta sección.',
          },
        ],
        status: 'PROVISIONAL',
        updatedAt: SEED_TIME,
      },
      {
        id: 'part-prologue',
        order: 2,
        title: 'Prólogo',
        kindLabel: 'Prólogo',
        purpose:
          'Establecer el vínculo entre Jack y Lucian, el crecimiento militar de Jack, la aparición de los portales y el inicio de la invasión.',
        summary:
          'Jack crece junto a Lucian, asciende hasta convertirse en general y enfrenta la apertura súbita de portales y la invasión de criaturas desde [el mundo fantástico].',
        keyEvents: [
          'Crianza y formación de Jack con Lucian',
          'Carrera militar de Jack hasta convertirse en general',
          'Aparición de portales por toda la Tierra',
          'Invasión de criaturas y caída del equipo de Jack en [el mundo fantástico]',
        ],
        involvedEntityIds: ['ent-jack', 'ent-lucian', 'ent-portals', 'ent-earth'],
        characterKnowledge: [
          {
            id: 'ck-prol-jack',
            characterId: 'ent-jack',
            characterLabel: 'Jack',
            knows:
              'Conoce a Lucian como su mentor y vive la invasión como comandante militar; aún está sin definir cuánto recuerda o sospecha sobre su propio origen.',
          },
          {
            id: 'ck-prol-lucian',
            characterId: 'ent-lucian',
            characterLabel: 'Lucian',
            knows:
              'Sabe que trajo a Jack desde [el mundo fantástico] sin su consentimiento y conoce la existencia de ambos mundos.',
          },
        ],
        readerKnowledge:
          'Quien lee aún no necesita saber todo sobre los motivos de Lucian ni sobre quién abrió los portales.',
        openQuestions: [
          '¿El sueño compartido de Lucian y Jack se conserva en la nueva versión?',
          '¿Cómo llegan exactamente Jack y su equipo al otro lado: nave, portal directo o emboscada?',
        ],
        drafts: [
          {
            id: 'draft-prol-ref',
            title: 'Resumen del prólogo original (referencia)',
            content:
              'Lucian cría a Jack en un desierto nevado. Jack crece, estudia y entra a la marina hasta convertirse en general. Se abren portales por todo el mundo, ambos comparten un sueño lúcido sobre un mundo de guerra y monstruos, y tras la invasión el escuadrón de Jack termina cayendo en un bosque cercano a un pueblo.',
            updatedAt: SEED_TIME,
            isReferenceOriginal: true,
          },
        ],
        status: 'EN_CONFLICTO',
        updatedAt: SEED_TIME,
      },
      {
        id: 'part-ch1',
        order: 3,
        title: 'Capítulo I — Llegada a [el bosque]',
        kindLabel: 'Capítulo',
        purpose:
          'Situar a Jack en territorio desconocido con su equipo, mostrar la extrañeza del entorno y desencadenar la pérdida de sus compañeros.',
        summary:
          'Jack y su equipo acampan en [el bosque] mientras divisan [la torre blanca] y [el pueblo cerca del bosque]. Tras dos días, una criatura parecida a un hombre-árbol ataca el campamento y Jack queda solo.',
        keyEvents: [
          'Avistamiento de [la torre blanca] y [el pueblo cerca del bosque]',
          'Campamento en [el bosque] esperando un rescate improbable',
          'Ataque de [la criatura hombre-árbol] y muerte de los compañeros de Jack',
        ],
        involvedEntityIds: ['ent-jack', 'ent-forest', 'ent-tree-creature', 'ent-white-tower', 'ent-village'],
        characterKnowledge: [
          {
            id: 'ck-ch1-jack',
            characterId: 'ent-jack',
            characterLabel: 'Jack',
            knows:
              'Sospecha que el cuartel general los dará por muertos y no enviará rescate; desconoce qué son las criaturas del bosque y qué mundo pisa.',
          },
        ],
        readerKnowledge:
          'Quien lee experimenta el desconcierto, el peso del liderazgo y el golpe emocional de perder al equipo desde la voz cercana de Jack.',
        openQuestions: [
          '¿Qué es [la torre blanca] que Jack ve al llegar?',
          '¿Por qué atacan [las criaturas hombre-árbol] al campamento en ese momento?',
        ],
        drafts: [
          {
            id: 'draft-ch1-ref',
            title: 'Notas del Capítulo I anterior (referencia)',
            content:
              'Just as we stepped out of the ship, while we were landing, the air felt heavy... On the horizon, far, far away, I could see a tower, white as bone and tall as the sky itself... Two days later, a 10-foot moss-covered tree-like creature attacks the camp and kills the squad. Jack buries them and takes their dog tags.',
            updatedAt: SEED_TIME,
            isReferenceOriginal: true,
          },
        ],
        status: 'PROVISIONAL',
        updatedAt: SEED_TIME,
      },
      {
        id: 'part-ch2',
        order: 4,
        title: 'Capítulo II — El camino y la caravana',
        kindLabel: 'Capítulo',
        purpose:
          'Mostrar la capacidad de observación de Jack, el contraste armónico del bosque y su primer contacto humano sin idioma común.',
        summary:
          'Jack descubre que [las criaturas hombre-árbol] lo ignoran si no hace ruido ni tala árboles. Llega a [el camino], detiene a unos bandidos que atacan una caravana y protege a [las dos mujeres y la niña].',
        keyEvents: [
          'Observación de la flora reactiva y fauna del bosque',
          'Rescate de [las dos mujeres y la niña] ante los bandidos',
          'Gesto de [la flor roja] camino al pueblo',
        ],
        involvedEntityIds: ['ent-jack', 'ent-forest', 'ent-women-girl', 'ent-village'],
        characterKnowledge: [
          {
            id: 'ck-ch2-jack',
            characterId: 'ent-jack',
            characterLabel: 'Jack',
            knows:
              'Aprende a evitar provocar a las criaturas del bosque; no comprende el idioma de las mujeres y se comunica por gestos.',
          },
          {
            id: 'ck-ch2-women',
            characterId: 'ent-women-girl',
            characterLabel: '[Las dos mujeres y la niña]',
            knows:
              'Solo saben que Jack es un extranjero extraño y muy capaz que las salvó de los bandidos.',
          },
        ],
        readerKnowledge:
          'Quien lee percibe el contraste entre la imagen temible del mundo en el prólogo y la armonía real del bosque, además del momento emocional con [la flor roja].',
        openQuestions: [
          '¿Quiénes son [las dos mujeres y la niña] y hacia dónde viajaban?',
          '¿Tiene [la flor roja] algún significado cultural o simbólico?',
        ],
        drafts: [
          {
            id: 'draft-ch2-ref',
            title: 'Notas del Capítulo II anterior (referencia)',
            content:
              'Jack notices the man-trees ignore him when he avoids loud noise and does not cut trees. On a road he sees bandits ambushing a reptile-drawn carriage, defeats them, and accompanies two women and a small girl toward the village despite not sharing a language. One woman gives him a small red flower.',
            updatedAt: SEED_TIME,
            isReferenceOriginal: true,
          },
        ],
        status: 'PROVISIONAL',
        updatedAt: SEED_TIME,
      },
      {
        id: 'part-ch3',
        order: 5,
        title: 'Capítulo III — Entrada en [el pueblo cerca del bosque]',
        kindLabel: 'Capítulo',
        purpose:
          'Abrir el contacto con la sociedad local de [el mundo fantástico] y plantear los primeros choques culturales y de idioma.',
        summary:
          'Jack entra en [el pueblo cerca del bosque] bajo miradas recelosas y sigue a las mujeres hasta un edificio parecido a una posada.',
        keyEvents: [
          'Llegada a [el pueblo cerca del bosque]',
          'Entrada en [la posada del pueblo]',
        ],
        involvedEntityIds: ['ent-jack', 'ent-village', 'ent-women-girl'],
        characterKnowledge: [
          {
            id: 'ck-ch3-jack',
            characterId: 'ent-jack',
            characterLabel: 'Jack',
            knows:
              'Nota que su aspecto llama la atención tanto como el de los habitantes a él; desconoce las leyes, costumbres y peligros del pueblo.',
          },
        ],
        readerKnowledge:
          'Se abre la etapa social y cultural de la estancia de Jack en el nuevo mundo.',
        openQuestions: [
          '¿Qué aspecto o rasgos culturales hacen que los habitantes del pueblo le parezcan extraños a Jack?',
          '¿Qué ocurre dentro de [la posada del pueblo]?',
        ],
        drafts: [],
        status: 'PROVISIONAL',
        updatedAt: SEED_TIME,
      },
    ],
    categories: [
      {
        id: 'cat-personas',
        name: 'Personas y relaciones',
        description: 'Identidad, vínculos, deseos, secretos y evolución de personajes.',
        defaultFields: ['Papel en la historia', 'Origen', 'Vínculos clave', 'Qué oculta o desconoce'],
      },
      {
        id: 'cat-lugares',
        name: 'Lugares y regiones',
        description: 'Mundos, regiones, bosques, asentamientos y puntos de referencia.',
        defaultFields: ['Ubicación / Escala', 'Clima y paisaje', 'Qué se sabe del lugar'],
      },
      {
        id: 'cat-culturas',
        name: 'Culturas, pueblos e instituciones',
        description: 'Sociedades, estructuras de poder, idiomas, costumbres y facciones.',
        defaultFields: ['Organización', 'Costumbres e idioma', 'Tensiones internas'],
      },
      {
        id: 'cat-criaturas',
        name: 'Criaturas, flora y fauna',
        description: 'Seres vivos, criaturas fantásticas y ecosistemas particulares.',
        defaultFields: ['Hábitat', 'Comportamiento', 'Relación con las personas'],
      },
      {
        id: 'cat-reglas',
        name: 'Magia, portales y reglas del mundo',
        description: 'Fenómenos, límites, costes y lo que se cree frente a lo que es real.',
        defaultFields: ['Qué se sabe', 'Límites o costes', 'Incógnitas abiertas'],
      },
      {
        id: 'cat-recursos',
        name: 'Recursos, objetos y tecnología',
        description: 'Materias primas, herramientas, armamento, transporte y objetos simbólicos.',
        defaultFields: ['Disponibilidad', 'Uso principal', 'Consecuencias en la trama'],
      },
      {
        id: 'cat-terminos',
        name: 'Términos y conceptos',
        description: 'Vocabulario propio, conceptos históricos y etiquetas provisionales.',
        defaultFields: ['Uso', 'Estado del término'],
      },
    ],
    entries: [
      {
        id: 'ent-jack',
        categoryId: 'cat-personas',
        name: 'Jack',
        summary:
          'Protagonista y narrador principal. Criado por Lucian en la Tierra tras haber sido llevado desde [el mundo fantástico] sin su consentimiento. Llega a ser general o líder militar.',
        notes:
          'En notas iniciales existe la posibilidad (no confirmada) de que sea hijo de un rey o de alguien noble. La nueva versión conservará su voz directa, personal y emocional.',
        customFields: [
          { id: 'cf-j1', label: 'Papel en la historia', value: 'Protagonista y perspectiva principal' },
          { id: 'cf-j2', label: 'Origen', value: 'Llevado desde [el mundo fantástico] a la Tierra por Lucian; posible linaje real o noble (PROPUESTA)' },
          { id: 'cf-j3', label: 'Vínculos clave', value: 'Lucian (mentor), su escuadrón militar, [las dos mujeres y la niña]' },
          { id: 'cf-j4', label: 'Qué oculta o desconoce', value: 'Aún por definir cuánto sabe o recuerda de su origen al comenzar la historia' },
        ],
        linkedEntryIds: ['ent-lucian', 'ent-earth', 'ent-fantasy-world', 'ent-women-girl'],
        status: 'PROVISIONAL',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-lucian',
        categoryId: 'cat-personas',
        name: 'Lucian',
        summary:
          'Figura clave que conecta los mundos y mentor de Jack. Lo llevó desde [el mundo fantástico] hasta la Tierra sin su consentimiento y lo educó durante parte de su vida.',
        notes:
          'Conflicto pendiente: en notas más recientes es un guerrero viajero entre mundos; en el borrador antiguo aparece como monje exiliado y ermitaño que encuentra a Jack en [el desierto nevado].',
        customFields: [
          { id: 'cf-l1', label: 'Papel en la historia', value: 'Mentor de Jack y puente entre mundos' },
          { id: 'cf-l2', label: 'Versión A del pasado', value: 'Guerrero que viajó entre mundos y trasladó a Jack sin su consentimiento' },
          { id: 'cf-l3', label: 'Versión B del pasado', value: 'Monje exiliado y ermitaño que encuentra a Jack en [el desierto nevado]' },
          { id: 'cf-l4', label: 'Qué oculta o desconoce', value: 'Sus motivos exactos para llevarse a Jack siguen sin definirse' },
        ],
        linkedEntryIds: ['ent-jack', 'ent-portals', 'ent-fantasy-world'],
        status: 'EN_CONFLICTO',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-women-girl',
        categoryId: 'cat-personas',
        name: '[Las dos mujeres y la niña]',
        isUnnamedPlaceholder: true,
        summary:
          'Pasajeras de una caravana atacada por bandidos en [el camino]. Jack interviene para protegerlas y las acompaña hasta [el pueblo cerca del bosque] sin compartir idioma.',
        notes:
          'Etiqueta descriptiva temporal hasta que decidas sus nombres, relación entre ellas y papel posterior en el pueblo.',
        customFields: [
          { id: 'cf-w1', label: 'Papel en la historia', value: 'Primer vínculo humano de Jack en [el mundo fantástico]' },
          { id: 'cf-w2', label: 'Vínculos clave', value: 'Jack (rescate en la caravana), [el pueblo cerca del bosque]' },
        ],
        linkedEntryIds: ['ent-jack', 'ent-village'],
        status: 'PROVISIONAL',
        sourceAuthor: 'referencia',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-earth',
        categoryId: 'cat-lugares',
        name: 'La Tierra',
        summary:
          'Planeta donde crece Jack y donde ocurre la crisis de recursos y la posterior invasión a través de portales.',
        notes:
          'Conviene precisar la gravedad real de la crisis: el borrador menciona escasez severa y pocos supervivientes, pero también universidades y ejércitos nacionales organizados.',
        customFields: [
          { id: 'cf-e1', label: 'Ubicación / Escala', value: 'Planeta' },
          { id: 'cf-e2', label: 'Recursos escasos', value: 'Carbono/CO₂, carbón, titanio, hierro y petróleo' },
        ],
        linkedEntryIds: ['ent-resources', 'ent-planet', 'ent-portals'],
        status: 'PROVISIONAL',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-planet',
        categoryId: 'cat-lugares',
        name: '[El planeta descubierto]',
        isUnnamedPlaceholder: true,
        summary:
          'Planeta misterioso parecido a la Tierra con abundantes recursos y minerales aún no explotados.',
        notes:
          'Incógnita central: todavía no se ha decidido si es el mismo lugar que [el mundo fantástico], un mundo conectado o un cuerpo distinto.',
        customFields: [
          { id: 'cf-p1', label: 'Ubicación / Escala', value: 'Planeta (relación con [el mundo fantástico] sin definir)' },
          { id: 'cf-p2', label: 'Qué se sabe del lugar', value: 'Abundante en recursos no explotados' },
        ],
        linkedEntryIds: ['ent-earth', 'ent-fantasy-world', 'ent-resources'],
        status: 'INCOGNITA',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-fantasy-world',
        categoryId: 'cat-lugares',
        name: '[El mundo fantástico]',
        isUnnamedPlaceholder: true,
        summary:
          'Mundo con sociedades de apariencia medieval, magia, criaturas extrañas y conflictos entre pueblos y figuras poderosas.',
        notes:
          'Sin nombre definitivo aún. De aquí procede Jack originalmente y aquí termina varado durante la invasión.',
        customFields: [
          { id: 'cf-fw1', label: 'Ubicación / Escala', value: 'Mundo / plano' },
          { id: 'cf-fw2', label: 'Rasgos actuales', value: 'Sociedades medievales, magia, criaturas singulares y disputas de poder' },
        ],
        linkedEntryIds: ['ent-forest', 'ent-village', 'ent-white-tower', 'ent-portals'],
        status: 'PROVISIONAL',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-forest',
        categoryId: 'cat-lugares',
        name: '[El bosque de llegada]',
        isUnnamedPlaceholder: true,
        summary:
          'Bosque extenso de árboles muy altos, aire denso, plantas sensibles al sonido y a la luz, y hogar de [las criaturas hombre-árbol].',
        notes:
          'Lugar donde caen Jack y su equipo y donde mueren sus compañeros.',
        customFields: [
          { id: 'cf-fo1', label: 'Ubicación / Escala', value: 'Región boscosa junto a una pradera' },
          { id: 'cf-fo2', label: 'Clima y paisaje', value: 'Árboles gigantes, arroyos, flora reactiva y aire espeso' },
        ],
        linkedEntryIds: ['ent-fantasy-world', 'ent-tree-creature', 'ent-village'],
        status: 'PROVISIONAL',
        sourceAuthor: 'referencia',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-village',
        categoryId: 'cat-lugares',
        name: '[El pueblo cerca del bosque]',
        isUnnamedPlaceholder: true,
        summary:
          'Asentamiento situado más allá de la pradera que bordea [el bosque de llegada]. Cuenta con una posada y habitantes que hablan un idioma desconocido para Jack.',
        notes: 'Sin nombre ni cultura específica definidos todavía.',
        customFields: [
          { id: 'cf-v1', label: 'Ubicación / Escala', value: 'Asentamiento rural / pueblo' },
          { id: 'cf-v2', label: 'Qué se sabe del lugar', value: 'Conectado por un camino de caravanas; los habitantes miran con recelo a Jack' },
        ],
        linkedEntryIds: ['ent-forest', 'ent-women-girl', 'ent-fantasy-world'],
        status: 'PROVISIONAL',
        sourceAuthor: 'referencia',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-white-tower',
        categoryId: 'cat-lugares',
        name: '[La torre blanca del horizonte]',
        isUnnamedPlaceholder: true,
        summary:
          'Estructura descomunal, blanca como el hueso y altísima, avistada por Jack desde el aire al llegar a [el bosque de llegada].',
        notes: 'Su función, constructores e importancia en la trama permanecen abiertos.',
        customFields: [
          { id: 'cf-wt1', label: 'Ubicación / Escala', value: 'Punto de referencia lejano en el horizonte' },
        ],
        linkedEntryIds: ['ent-forest', 'ent-fantasy-world'],
        status: 'INCOGNITA',
        sourceAuthor: 'referencia',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-tree-creature',
        categoryId: 'cat-criaturas',
        name: '[Criatura hombre-árbol]',
        isUnnamedPlaceholder: true,
        summary:
          'Criatura cubierta de musgo de unos tres metros, con cuatro brazos como ramas y piernas como troncos. Jack la llama provisionalmente "espíritu-árbol".',
        notes:
          'Aniquila al escuadrón de Jack en el campamento, pero posteriormente Jack nota que lo ignora si no hace ruido fuerte ni corta árboles.',
        customFields: [
          { id: 'cf-tc1', label: 'Hábitat', value: '[El bosque de llegada] (emergió de un charco o zona húmeda)' },
          { id: 'cf-tc2', label: 'Comportamiento', value: 'Territorial ante ruido o tala; indiferente ante quien respeta el bosque' },
        ],
        linkedEntryIds: ['ent-forest', 'ent-jack'],
        status: 'PROVISIONAL',
        sourceAuthor: 'referencia',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-portals',
        categoryId: 'cat-reglas',
        name: 'Los portales entre mundos',
        summary:
          'Aberturas que aparecen por toda la Tierra antes de la invasión de criaturas desde [el mundo fantástico].',
        notes:
          'No está definido quién los abrió, con qué propósito ni cómo se relacionan con los viajes previos de Lucian o el hallazgo de [el planeta descubierto].',
        customFields: [
          { id: 'cf-po1', label: 'Qué se sabe', value: 'Aparecen en múltiples puntos de la Tierra y permiten el paso de criaturas invasoras' },
          { id: 'cf-po2', label: 'Límites o costes', value: 'Por definir' },
          { id: 'cf-po3', label: 'Incógnitas abiertas', value: 'Causa, origen, control y relación con Lucian y Jack' },
        ],
        linkedEntryIds: ['ent-earth', 'ent-fantasy-world', 'ent-lucian', 'ent-planet'],
        status: 'INCOGNITA',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ent-resources',
        categoryId: 'cat-recursos',
        name: 'Crisis de recursos terrestres',
        summary:
          'Escasez prolongada en la Tierra de carbono/CO₂, carbón, titanio, hierro y petróleo.',
        notes:
          'Impulsa la búsqueda de recursos fuera de la Tierra, pero conviene afinar su impacto cotidiano y científico.',
        customFields: [
          { id: 'cf-re1', label: 'Disponibilidad', value: 'Crítica en la Tierra; abundante en [el planeta descubierto]' },
          { id: 'cf-re2', label: 'Consecuencias en la trama', value: 'Motiva la esperanza humana hacia el nuevo planeta' },
        ],
        linkedEntryIds: ['ent-earth', 'ent-planet'],
        status: 'PROVISIONAL',
        sourceAuthor: 'autora',
        updatedAt: SEED_TIME,
      },
    ],
    names: [
      {
        id: 'name-jack',
        writtenForm: 'Jack',
        pronunciation: 'Yák / Dʒæk',
        originCulture: 'Tierra (nombre de crianza)',
        meaning: 'Por decidir (si conserva o no otro nombre de nacimiento en [el mundo fantástico])',
        variants: ['General Jack'],
        targetType: 'persona',
        linkedEntryId: 'ent-jack',
        status: 'PROVISIONAL',
        toneNotes: 'Directo, cercano y terrestre; contrasta con un posible origen noble o fantástico.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'name-lucian',
        writtenForm: 'Lucian',
        pronunciation: 'Lú-sian',
        originCulture: 'Por decidir (posible origen de [el mundo fantástico])',
        meaning: 'Sin definir en canon',
        variants: ['El mentor', 'El ermitaño (borrador previo)'],
        targetType: 'persona',
        linkedEntryId: 'ent-lucian',
        status: 'PROVISIONAL',
        toneNotes: 'Suena clásico, sobrio y algo atemporal; encaja bien tanto con guerrero como con mentor.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'name-planet-placeholder',
        writtenForm: '[El planeta descubierto]',
        isUnnamedPlaceholder: true,
        placeholderLabel: '[El planeta descubierto]',
        pronunciation: '',
        originCulture: 'Etiqueta descriptiva temporal',
        meaning: 'Sin nombre asignado todavía',
        variants: [],
        targetType: 'lugar',
        linkedEntryId: 'ent-planet',
        status: 'INCOGNITA',
        toneNotes: 'Se mantiene sin nombre hasta definir su relación con [el mundo fantástico].',
        updatedAt: SEED_TIME,
      },
      {
        id: 'name-world-placeholder',
        writtenForm: '[El mundo fantástico]',
        isUnnamedPlaceholder: true,
        placeholderLabel: '[El mundo fantástico]',
        pronunciation: '',
        originCulture: 'Etiqueta descriptiva temporal',
        meaning: 'Sin nombre asignado todavía',
        variants: [],
        targetType: 'lugar',
        linkedEntryId: 'ent-fantasy-world',
        status: 'INCOGNITA',
        toneNotes: 'Conviene decidir primero su tono cultural y lingüístico antes de bautizarlo.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'name-tree-spirit',
        writtenForm: 'Espíritu-árbol',
        isUnnamedPlaceholder: true,
        placeholderLabel: '[Criatura hombre-árbol]',
        pronunciation: '',
        originCulture: 'Apodo improvisado por Jack',
        meaning: 'Nombre descriptivo que Jack usa en el Capítulo I',
        variants: ['Hombre-árbol', 'Tree spirit (borrador en inglés)'],
        targetType: 'criatura',
        linkedEntryId: 'ent-tree-creature',
        status: 'PROPUESTA',
        toneNotes: 'Refleja la mirada externa de Jack; los pueblos locales probablemente usen otro nombre.',
        updatedAt: SEED_TIME,
      },
    ],
    timeline: [
      {
        id: 'ev-crisis',
        order: 1,
        title: 'Inicio de la crisis de recursos en la Tierra',
        datePrecision: 'aproximada',
        dateLabel: 'Años antes de la invasión',
        numericYear: null,
        duration: 'Décadas (por precisar)',
        locationEntryId: 'ent-earth',
        locationLabel: 'La Tierra',
        participantIds: ['ent-earth'],
        causes: 'Agotamiento de carbono/CO₂, carbón, titanio, hierro y petróleo.',
        causeEventIds: [],
        consequences: 'Búsqueda desesperada de alternativas y hallazgo de [el planeta descubierto].',
        knownBy: 'Toda la población de la Tierra.',
        status: 'PROVISIONAL',
        notes: 'Falta definir la intensidad exacta de la crisis para encajarla con la vida cotidiana de Jack.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ev-abduction',
        order: 2,
        title: 'Traslado de Jack a la Tierra por Lucian',
        datePrecision: 'relativa',
        dateLabel: 'Infancia temprana de Jack',
        numericYear: null,
        duration: 'Puntual',
        locationEntryId: 'ent-fantasy-world',
        locationLabel: '[El mundo fantástico] -> La Tierra',
        participantIds: ['ent-lucian', 'ent-jack'],
        causes: 'Motivo aún desconocido (posible conexión con un origen real/noble de Jack).',
        causeEventIds: [],
        consequences: 'Jack crece en la Tierra bajo la tutela de Lucian.',
        knownBy: 'Lucian. Sin definir qué sabe o recuerda Jack.',
        status: 'EN_CONFLICTO',
        notes: 'Pendiente conciliar con la versión anterior donde Lucian ermitaño encuentra a Jack en [el desierto nevado].',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ev-military',
        order: 3,
        title: 'Formación de Jack y ascenso a general',
        datePrecision: 'relativa',
        dateLabel: 'Juventud y madurez temprana de Jack',
        numericYear: null,
        duration: 'Varios años',
        locationEntryId: 'ent-earth',
        locationLabel: 'La Tierra',
        participantIds: ['ent-jack', 'ent-lucian'],
        causes: 'Necesidad de abrirse camino y liderazgo natural de Jack.',
        causeEventIds: ['ev-abduction'],
        consequences: 'Jack queda al mando de un escuadrón cuando estalla la crisis de los portales.',
        knownBy: 'Jack, Lucian y las fuerzas armadas.',
        status: 'PROVISIONAL',
        notes: 'Evaluar la edad de Jack al alcanzar el rango de general.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ev-portals',
        order: 4,
        title: 'Aparición de portales e invasión a la Tierra',
        datePrecision: 'desconocida',
        dateLabel: 'Día de la invasión (fecha por fijar)',
        numericYear: null,
        duration: 'Por definir',
        locationEntryId: 'ent-earth',
        locationLabel: 'Múltiples regiones de la Tierra',
        participantIds: ['ent-jack', 'ent-portals'],
        causes: 'Incógnita abierta: quién abrió los portales y por qué atacan las criaturas.',
        causeEventIds: [],
        consequences: 'Batalla global; Jack y su equipo cruzan o caen hacia [el mundo fantástico].',
        knownBy: 'Toda la Tierra; alcance del conocimiento en [el mundo fantástico] por definir.',
        status: 'PROVISIONAL',
        notes: 'Revisar cómo pasa el escuadrón al otro lado (nave enemiga vs. cruce directo).',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ev-forest-attack',
        order: 5,
        title: 'Ataque en [el bosque de llegada] y pérdida del escuadrón',
        datePrecision: 'relativa',
        dateLabel: 'Dos días tras caer en [el mundo fantástico]',
        numericYear: null,
        duration: 'Unas horas',
        locationEntryId: 'ent-forest',
        locationLabel: '[El bosque de llegada]',
        participantIds: ['ent-jack', 'ent-tree-creature'],
        causes: 'El escuadrón acampa en territorio de [las criaturas hombre-árbol].',
        causeEventIds: ['ev-portals'],
        consequences: 'Jack queda completamente solo y emprende la marcha hacia [el pueblo cerca del bosque].',
        knownBy: 'Solo Jack.',
        status: 'PROVISIONAL',
        notes: 'Hito emocional central del Capítulo I.',
        updatedAt: SEED_TIME,
      },
      {
        id: 'ev-caravan',
        order: 6,
        title: 'Rescate de la caravana y llegada a [el pueblo cerca del bosque]',
        datePrecision: 'relativa',
        dateLabel: 'Poco después del ataque en el bosque',
        numericYear: null,
        duration: 'Menos de un día',
        locationEntryId: 'ent-village',
        locationLabel: '[El camino] -> [El pueblo cerca del bosque]',
        participantIds: ['ent-jack', 'ent-women-girl'],
        causes: 'Unos bandidos emboscan la caravana de [las dos mujeres y la niña].',
        causeEventIds: ['ev-forest-attack'],
        consequences: 'Jack consigue entrada al pueblo acompañado por ellas, pese a no compartir idioma.',
        knownBy: 'Jack, [las dos mujeres y la niña] y los bandidos.',
        status: 'PROVISIONAL',
        notes: 'Incluye el gesto de [la flor roja].',
        updatedAt: SEED_TIME,
      },
    ],
    maps: [
      {
        id: 'map-arrival-region',
        name: 'Zona de llegada (esquema inicial)',
        scale: 'region',
        orientation: 'Norte arriba (orientación provisional)',
        scaleNote: 'Distancias aproximadas sin fijar todavía; basadas solo en las notas de los Capítulos I–III.',
        notes:
          'Esquema editable para situar las relaciones espaciales conocidas al llegar Jack. Puedes mover marcadores, añadir zonas o cambiar rutas manualmente.',
        layers: [
          { id: 'lay-terreno', name: 'Terreno', color: '#3E6B48', visible: true },
          { id: 'lay-asentamientos', name: 'Asentamientos', color: '#2548B5', visible: true },
          { id: 'lay-rutas', name: 'Rutas', color: '#8C6239', visible: true },
          { id: 'lay-desconocido', name: 'Zonas desconocidas', color: '#6E5A82', visible: true },
          { id: 'lay-fronteras', name: 'Fronteras', color: '#A33E3E', visible: true },
        ],
        markers: [
          {
            id: 'mk-camp',
            label: 'Campamento en [el bosque]',
            x: 240,
            y: 350,
            layerId: 'lay-terreno',
            linkedEntryId: 'ent-forest',
            notes: 'Zona de caída del equipo y ataque de [la criatura hombre-árbol].',
            status: 'PROVISIONAL',
          },
          {
            id: 'mk-road',
            label: 'Tramo de la caravana',
            x: 470,
            y: 410,
            layerId: 'lay-rutas',
            notes: 'Punto del camino donde Jack detiene a los bandidos y conoce a [las dos mujeres y la niña].',
            status: 'PROVISIONAL',
          },
          {
            id: 'mk-meadow',
            label: '[La pradera]',
            x: 560,
            y: 280,
            layerId: 'lay-terreno',
            notes: 'Explanada abierta entre el bosque denso y el pueblo.',
            status: 'PROVISIONAL',
          },
          {
            id: 'mk-village',
            label: '[El pueblo cerca del bosque]',
            x: 740,
            y: 320,
            layerId: 'lay-asentamientos',
            linkedEntryId: 'ent-village',
            notes: 'Destino al que Jack llega siguiendo a las mujeres hasta una posada.',
            status: 'PROVISIONAL',
          },
          {
            id: 'mk-tower',
            label: '[La torre blanca]',
            x: 790,
            y: 110,
            layerId: 'lay-desconocido',
            linkedEntryId: 'ent-white-tower',
            notes: 'Visible en el horizonte lejano al aterrizar; distancia real aún desconocida.',
            status: 'INCOGNITA',
          },
        ],
        routes: [
          {
            id: 'rt-camp-road',
            fromMarkerId: 'mk-camp',
            toMarkerId: 'mk-road',
            label: 'Marcha en solitario por el bosque',
            distanceKm: null,
            distanceLabel: 'Por definir',
            travelTimeHours: null,
            travelTimeLabel: 'Varias horas a pie (aprox.)',
            layerId: 'lay-rutas',
            notes: 'Jack avanza en silencio evitando provocar a las criaturas del bosque.',
          },
          {
            id: 'rt-road-village',
            fromMarkerId: 'mk-road',
            toMarkerId: 'mk-village',
            label: 'Camino de caravanas al pueblo',
            distanceKm: null,
            distanceLabel: 'Por definir',
            travelTimeHours: null,
            travelTimeLabel: 'Trayecto a pie junto a las mujeres',
            layerId: 'lay-rutas',
            notes: 'Atraviesa bordes de flores rojas antes de entrar en el asentamiento.',
          },
        ],
        updatedAt: SEED_TIME,
      },
    ],
    manualAlerts: [
      {
        id: 'alert-earth-collapse',
        kind: 'regla_contradictoria',
        title: 'Grado de colapso en la Tierra frente a instituciones activas',
        description:
          'Las notas iniciales hablan de escasez severa y pocos seres vivos supervivientes en la Tierra, pero el borrador muestra escuelas, universidad y ejércitos capaces de rechazar la invasión.',
        involvedRefs: [
          { section: 'archivo', id: 'ent-earth', label: 'La Tierra' },
          { section: 'archivo', id: 'ent-resources', label: 'Crisis de recursos terrestres' },
          { section: 'historia', id: 'part-prologue', label: 'Prólogo' },
        ],
        resolution: 'abierta',
        userNote: '',
        autoDetected: false,
      },
      {
        id: 'alert-world-tone',
        kind: 'regla_contradictoria',
        title: 'Contraste entre el mundo del sueño y el bosque real',
        description:
          'En el prólogo anterior el otro mundo se presenta como puro caos y guerra, pero en los Capítulos I y II Jack encuentra un bosque en armonía y un pueblo aparentemente tranquilo.',
        involvedRefs: [
          { section: 'historia', id: 'part-prologue', label: 'Prólogo' },
          { section: 'historia', id: 'part-ch2', label: 'Capítulo II — El camino y la caravana' },
          { section: 'archivo', id: 'ent-forest', label: '[El bosque de llegada]' },
        ],
        resolution: 'abierta',
        userNote: '',
        autoDetected: false,
      },
    ],
    alertOverrides: {},
    references: [
      {
        id: 'ref-original-draft',
        title: 'Borrador original completo (Introducción a Capítulo III)',
        rawText: ORIGINAL_DRAFT_TEXT,
        importedAt: SEED_TIME,
        notes: 'Material de referencia conservado sin modificar. Las decisiones nuevas se editan en las secciones del Atlas.',
      },
    ],
    proposals: [],
    chatMessages: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        mode: 'explorar',
        text:
          '### Bienvenida al Taller editorial\n\nHe organizado tus notas iniciales y el borrador previo manteniendo cada punto en su estado real:\n- **Hechos base actuales:** en estado PROVISIONAL hasta que tú los confirmes.\n- **Dudas abiertas:** marcadas como INCÓGNITA o EN CONFLICTO (como el doble pasado de Lucian).\n- **Sugerencias nuevas:** siempre llegarán como PROPUESTA para que tú decidas si aceptarlas, editarlas o descartarlas.\n\n**Siguiente decisión:** ¿Qué tema o personaje quieres trabajar primero en este turno?',
        createdAt: SEED_TIME,
      },
    ],
    history: [
      {
        id: 'hist-seed',
        timestamp: SEED_TIME,
        section: 'proyecto',
        itemId: 'project-root',
        itemTitle: 'Carga inicial del proyecto',
        summary: 'Se creó la base del proyecto con el material de referencia y estados provisionales.',
        previousState: null,
      },
    ],
  };
}
