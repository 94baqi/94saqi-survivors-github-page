# RO Survivors: edición para navegador

[繁體中文](README.md) · [English](README.en.md) · **Español** · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md)

RO Survivors es un juego de acción y supervivencia inspirado en *Ragnarok Online*. Elige una clase, enfréntate a oleadas de monstruos y escoge habilidades al subir de nivel. Esta versión funciona en el navegador. Puedes jugar en solitario como invitado, sin instalar nada ni crear una cuenta.
Cualquiera puede alojar su propia copia. Las partidas se exportan e importan, así que puedes llevártelas y no pierdes tu progreso si un servidor cierra.

**[Jugar ahora](https://ro.philforge.com/)**

**[Unirse al servidor de Discord](https://discord.com/invite/gnExqbfnj)**

## Partidas guardadas

En otros sitios que alojan el juego también puedes [entrar con una cuenta oficial](#usar-cuentas-oficiales-en-otros-sitios) y compartir progreso, amigos y gremio con el sitio principal. Si prefieres guardar las cuentas y el progreso en tu propia base de datos, consulta [Cuentas y partidas en la nube propias](#cuentas-y-partidas-en-la-nube-propias).

- La portada tiene las pestañas Invitado, Entrar y Registro. Los jugadores nuevos se registran con un correo, una contraseña y un código que reciben por correo. Al entrar, la partida en la nube es la principal. Entra con el mismo correo en otro dispositivo para continuar. Si solo hay progreso nuevo en el dispositivo, se sube automáticamente. Si cambiaron ambas partidas, el juego intenta respaldar el progreso local en el Historial de partidas y después carga la de la nube, aunque falle el respaldo. El progreso que no se subió puede perderse. [Guía de partidas en la nube (en chino)](docs/cloud-save.md)
- Vender equipo, refinar, terminar un nivel y recoger botín en un nivel individual que se puede retomar inician la sincronización de inmediato. Los cambios seguidos se suben juntos. Antes de cambiar de dispositivo, comprueba en la selección de personaje que la partida está sincronizada.
- En un mismo navegador, el invitado y cada cuenta tienen sus propios personajes, almacén, progreso e Historial de partidas. Al pasar a Invitado se pausa la sincronización. Al volver a Entrar se reanuda la sesión si sigue siendo válida. En dispositivos compartidos, cierra la sesión antes de irte.
- **Transferir partida de invitado**: entra en la cuenta de destino y abre Partida en la nube → Transferir partida de invitado. Revisa los personajes de ambos lados y la cuenta de destino. Solo cuando confirmes se respaldará el progreso anterior y se reemplazará toda la partida de la cuenta. La partida de invitado se conserva, y los personajes y objetos no se combinan.
- Al borrar los datos del sitio se eliminan las partidas locales. Cada navegador y dispositivo tiene las suyas.
- **Exportar e importar**: elige Exportar partida para ver los personajes y el equipo, y después Descargar JSON para guardar el archivo. Elige Importar partida para abrir un JSON y ver su contenido. Tu progreso actual solo se reemplaza al confirmar Respaldar e importar. Durante la importación no se descarga nada automáticamente. Al terminar puedes descargar un respaldo de la partida anterior.

<img width="255" height="114" alt="Botones de partida en la selección de personaje" src="https://github.com/user-attachments/assets/152c29d4-9e0c-4f1f-89d8-9cedfa9b5d68" />

## Cómo jugar

1. Abre la página, espera a que cargue y empieza el juego. Elige una clase y crea un personaje.
2. En la Plaza de la Fuente de Prontera, acércate al Capitán de expedición y habla con él.
3. Elige el primer nivel, Campo de Prontera. Pulsa el botón de partir o la barra espaciadora y confirma la dificultad. Los niveles normales, incluidos T3 y T4, permiten velocidad 1×, 2× o 3×. En combates individuales puedes cambiarla en cualquier momento.
4. Los ataques y las habilidades son automáticos. Muévete para esquivar a los monstruos y elige qué habilidades aprender o mejorar al subir de nivel.

Para ocultar o mostrar el escudo, abre la pestaña de apariencia del personaje, elige Escudo y toca el ojo de la esquina superior derecha de la vista previa. Cada personaje recuerda el ajuste, incluso al cambiar de escudo. Al mostrarlo de nuevo se conserva el aspecto que habías aplicado. Ocultarlo no afecta a la defensa, las cartas, las habilidades de escudo ni las armas de la mano izquierda.

## Contenido del juego

- **Cartero de la Puerta Sur**: camina hacia abajo a la derecha desde el Armero para leer anuncios y cartas de eventos. Los invitados pueden leer el correo público. Con una cuenta puedes abrir Contacto para escribir, leer respuestas y recoger adjuntos. El signo de exclamación indica cartas sin leer o recompensas pendientes. Las marcas de leído y borrado del correo público se comparten entre los personajes de una misma partida y se incluyen en los respaldos y en la nube.
- **Caballería de Glast Heim 1F**: expedición del capítulo 2 (`gl_knt01`, rango 4, nivel 68–72). Juega en solitario, o en un grupo normal o rápido de 2 o 3 desde la Puerta Sur. Cada miembro debe haber derrotado con ese personaje al Cazador oscuro en una expedición normal del Biolab y tener al menos 580 de puntuación de equipo. En grupo, cada uno recibe una copia del equipo (rango 4, nivel de objeto 72) y de las cartas recogidas. Giant Whisper, Mighty Raydric y Dark Illusion aparecen en los minutos 3, 6 y 9. La rara Alice tiene un 20 % de probabilidad de aparecer en 4:30, como máximo una vez por partida. Si a alguien le falta, al derrotarla hay una única tirada del 1 % fijo para su huevo, también en Fácil. Si lo recogen, todos los que no la tengan pueden incubarla en la pantalla de resultados y llevarla desde la pestaña de mascotas. Cuando veas las lanzas ilusorias, muévete de lado hasta quedar entre dos líneas de aviso. Durante la Lluvia de meteoritos caen siete meteoritos sobre ti y a tu alrededor, así que sal de los círculos. Con los jefes reforzados, Dark Illusion también usa lanzas en cruz. Muévete en diagonal hacia un hueco. Este nivel tiene [siete cartas (en chino)](docs/knights-hall-cards.md).
- **Prisión de Glast Heim 2F**: la expedición que sigue a la Caballería (`gl_prison1`, rango 4, nivel 72–76). Juega en solitario, o en un grupo normal o rápido desde la Puerta Sur. El personaje debe haber derrotado a Dark Illusion en la Caballería 1F y tener al menos 610 de puntuación de equipo. El combate transcurre en la sala central de celdas y empieza en la entrada sur. Skeleton Prisoner, Zombie Prisoner, Injustice, Rybio, Phendark y Zealotus usan las animaciones originales en ocho direcciones y los sonidos disponibles en el cliente. Hunter Fly y Cramp reutilizan gráficos existentes con valores propios de este nivel, y los mismos monstruos de otros mapas no cambian. Las versiones jefe de Rybio e Injustice aparecen en los minutos 3 y 6, y la MVP Zealotus en el 9. Barre con el látigo los 45 grados frente a ella, en cualquiera de los dos sentidos, y lanza cadenas finas en ocho direcciones aleatorias con su danza de cadenas. Con los jefes reforzados también se teletransporta junto a un jugador. Las imágenes de las cadenas y los sonidos del látigo y las cadenas proceden del cliente original. El equipo no repite el de la Caballería. Añade tipos poco comunes en otros mapas de rango 4: espadas, lanzas y hachas de una mano, látigos, instrumentos, revólveres, libros y diez adornos de cabeza medios e inferiores. Los que caen aquí son de rango 4 y sus atributos de habilidad pueden ser de segunda clase. Zealotus suelta un látigo especial. Hunter Fly y Cramp conservan sus cartas. Los otros seis monstruos sueltan sus cartas originales. Consulta las [cartas de la Prisión 2F (en chino)](docs/glast-prison-cards.md).
- **Aliza**: cuando Alice alcanza 910 de intimidad (Leal), la Cuidadora de pets de la Plaza de la Fuente o de la Puerta Sur puede evolucionarla. Conservas a Alice y su intimidad. Aliza empieza con 250. Cuando es Leal da +2 de armadura, −2 % de daño recibido y +6 % a la curación de habilidades y carne. En grupo cuenta la bonificación de quien lanza la habilidad, para sí mismo y sus compañeros. La regeneración natural y el robo de vida no cambian.
- **Refinado continuo**: los invitados y los jugadores con cuenta pueden usar el herrero de la Plaza de la Fuente o de la Puerta Sur. Filtra el equipo por clase, habilidad y parte de la armadura. El objetivo inicial es el límite seguro de +4. Para +5 o más debes elegirlo y confirmarlo, porque un fallo destruye el equipo con sus cartas y joyas. Los intentos se detienen al pulsar Detener, cambiar de equipo, cerrar la ventana o pasar a otra pestaña. Los resultados ya obtenidos se conservan. Las cuentas en la nube también se detienen si pierden la conexión u otro dispositivo toma el control.
- **Campo de pruebas**: habla con su bibliotecario en la Plaza de la Fuente. En solitario, elige una habilidad, un Poring o un grupo, cinco tipos de objetos de cofre y 15 mejoras comunes. A los cinco minutos puedes copiar el informe de daño. Se aplican tu equipo y tus talentos. No hay EXP ni botín, y no se escribe nada en la partida local ni en la nube. Puedes volver a la plaza desde el menú de pausa, y una expedición sin terminar se conserva.
- **Mazmorra especial**: este NPC está entre el Capitán de expedición y la Anfitriona del Festival, a la derecha de la Plaza de la Fuente.
- **Gran expedición · Dark Lord (versión de prueba)**: elige Gran expedición en el NPC Mazmorra especial para ir en solitario. En grupo, el líder la fija como destino en la Puerta Sur, lo que abre la cuarta y la quinta plaza. Se puede partir cuando todos estén listos, aunque solo esté el líder. Las expediciones normales siguen siendo de uno a tres jugadores. Elige 10 mejoras y enfréntate directamente a Dark Lord. La prueba no da EXP, botín ni cuenta como victoria en Glast Heim, y el combate no se guarda.
  - **Dificultad fija para cinco**: de uno a cinco jugadores tienen 5 minutos a velocidad 1×. El jefe tiene 2 millones de HP, 200 de ataque base y un escudo de 80 000. Antes de la reducción, su golpe fuerte hace 440 de daño, la onda de toda la arena 160 a cada jugador y el estallido sombrío por no romper el escudo 520 a cada jugador.
  - **Grupos de cuatro o cinco**: el tanque empieza delante y los demás a ambos lados. Los compañeros cercanos se atenúan y sus habilidades solo muestran el gesto de lanzamiento. Sigues viendo tus efectos y tus números de daño.
  - **HP de los compañeros**: en el móvil y en grupos de cuatro o cinco se usa una lista compacta. El color detrás del nombre muestra el HP restante y se reduce de derecha a izquierda. Es verde con buena salud, amarillo al 60 % o menos y rojo al 30 % o menos. La barra sobre cada personaje usa los mismos colores. El HP recién perdido queda en rojo un momento, y un marco dorado señala el objetivo del jefe. Cuando alguien cae, su fila muestra el progreso del rescate.
  - **Postura de tanque**: cualquier clase puede marcarla antes de partir en solitario, o en la ventana de grupo antes de pulsar Prepararse. Está desactivada al principio. Haces un 20 % menos de daño, recibes un 15 % menos y generas amenaza ×5. La lista de miembros muestra quién la usa. Para cambiarla, deja de estar listo. Solo dura esta expedición.
  - **Swordsman, Knight y Crusader** empiezan con Provocar y Resistir. Un golpe de Provocar fija al jefe 5 segundos y desvía hacia ti el golpe fuerte que esté preparando. La amenaza es ×3 durante Resistir. Un Crusader con escudo también tiene Autoguardia, y cada bloqueo suma amenaza igual a 10 veces el daño bloqueado.
  - **Blacksmith**: Grito enloquecido fija al jefe 5 segundos, puede desviar un golpe fuerte y da amenaza ×3. Mientras Aumentar peso reduce el daño, la amenaza es ×5. Si coinciden, cuenta la más alta.
  - **Monk**: empieza con Combo en cadena. Los golpes de Combo en cadena y Remate de combo generan amenaza ×3. Todas las bonificaciones de clase se multiplican con la Postura de tanque.
  - La onda alcanza a todos los jugadores vivos, así que quédate cerca de quien cure. Las clases de Acolyte empiezan con Curar y los Alchemist con Lanzar poción.
  - Concentrad los ataques en el escudo cuando aparezca. Si lo rompéis en 10 segundos, el jefe queda aturdido 5 segundos. Si no, todo el grupo recibe un estallido sombrío.
- **Defensa del Campamento Goblin**: minijuego de defensa de torres en el NPC Mazmorra especial, disponible desde la Plaza de la Fuente y la Puerta Sur. Los goblins atacan por dos caminos. Defiende el campamento unos cinco minutos con hasta ocho combatientes. Puedes llevar cualquier personaje de la misma partida. Atributos, equipo, refinado, cartas y talentos se convierten en valores de defensa, y mercenarios con valores fijos cubren las clases que falten. La clase decide el papel, el coste, la cantidad de bloqueos y el alcance. Se consiguen hasta tres estrellas. No da EXP ni botín. El mejor resultado y el último equipo quedan solo en este dispositivo y no se sincronizan con la nube. Las reglas y los valores están en `standalone-tower-defense-rules.js`.
- **Infierno de Hormigas**: el NPC Mazmorra especial de la Puerta Sur de Prontera ofrece dos eventos. Por ahora ambos son contra la reina, Maya. El **jefe mundial** abre a los 30 minutos de cada hora. Todos luchan contra el mismo jefe en un mapa, con un máximo de 100 jugadores por mapa, en solitario o con el grupo completo en el mismo mapa. El **jefe de mazmorra** abre a cada hora en punto, y cada jugador o grupo lucha en su propio mapa. El HP, las clasificaciones y las recompensas son independientes.
- **Festival de la Nieve de Lutie**: el nivel navideño que sigue al Festival de los Faroles. Habla con Santa Claus, a la derecha de la Anfitriona del Festival en la Plaza de la Fuente o la Puerta Sur, para abrir regalos, ver tu colección, preparar un calcetín de los deseos o partir. Con el calcetín colgado, Garm aparece siempre, igual que en grupo. Es de rango 4 (nivel 68–72), un paso por encima del Biolab, y suelta equipo de rango 4. No exige puntuación de equipo y admite grupos. Usa el campo, los monstruos y la música originales de Lutie, con nieve, ventiscas y suelo helado. Siete jefes tienen sus propios ataques, y el raro Garm puede aparecer después de Stormy Knight. Los regalos de los jefes contienen 28 trajes navideños originales. Consulta el [documento de diseño (en chino)](docs/christmas-festival-design.md).
- **Clases ampliadas**: Taekwon, Ninja y Gunslinger se pueden elegir al crear un personaje.
- **Torre Sin Fin**: tras la historia del Castillo de Prontera, Ninja y Gunslinger pueden entrar una vez despertados, y Taekwon puede convertirse en Star Gladiator o Soul Linker. Las demás clases también necesitan su segunda clase. Cada personaje derrota a los MVP de los niveles en orden, y cada uno abre 10 pisos.
- **Las habilidades avanzadas de segunda clase** se desbloquean una a una. Después de elegir una especialización, pon al menos un punto en el nodo morado de la habilidad para que aparezca entre las cartas de expedición. Si retiras el último punto, deja de aparecer en expediciones nuevas. Al retomar una partida se conservan las habilidades y mejoras ya obtenidas.
- **La bonificación de daño de habilidad** se aplica en solitario, grupo, PvP, duelos y otros modos que comparten el cálculo de daño. Las habilidades de segunda clase empiezan con un 5 % y suman 2 puntos porcentuales por cada carta de esa habilidad, hasta el 25 %. Las avanzadas empiezan con un 10 % y suman 4 puntos por carta, hasta el 50 %. Ambas llegan al máximo con la décima carta. Las habilidades de primera clase y la curación siguen las reglas originales.

### Enviar correo a todos los jugadores

Añade una carta a [mail.json](ro-survivors-frontend-2026-12-02/mail.json) con el formato existente y publica tu sitio. Los jugadores la verán al entrar en la Puerta Sur o al volver a abrir el buzón. Conserva las cartas antiguas para que se puedan releer. Cada carta necesita un `id` único y permanente (minúsculas inglesas, números y guiones). Mantén el mismo `id` al editarla. Las fechas usan `YYYY-MM-DD` y marcan el orden. Una fecha futura también se muestra de inmediato. `title` y `body` son texto sin formato. Si falta el idioma del jugador, se usa el inglés y después el chino tradicional.

El archivo es público, así que no incluyas datos personales ni mensajes privados. El correo público no admite adjuntos.

### Correo de los jugadores y recompensas

Entra en tu cuenta, busca al Cartero en la Puerta Sur y elige Contacto para escribir al administrador. El asunto admite 80 caracteres y el mensaje 2000, con un máximo de 5 cartas por minuto. Las respuestas llegan al buzón del juego de la misma cuenta. Actualiza la lista para ver respuestas y cartas nuevas. En ella se indica lo que has leído y recogido. Pulsa Recoger para añadir a la cuenta las cartas, los minerales de refinado y los puntos Kafra. No envíes contraseñas ni códigos de acceso.

Los invitados no pueden enviar correo ni recoger recompensas. En los sitios de terceros que usan cuentas oficiales, se dirige a los jugadores al sitio oficial. Las cartas privadas, las respuestas y el registro de recompensas quedan en el servicio de cuentas y no se exportan con la partida. Restaurar una partida anterior a la entrega reemplaza el almacén y no permite recoger de nuevo. Esta función necesita el servicio de cuentas. Publicar solo el sitio estático no activa el correo privado.

## Amigos

Entra en tu cuenta y abre Amigos en la selección de personaje, la Plaza de la Fuente o la Puerta Sur para elegir tu ID de jugador. Envía una invitación con el ID completo de la otra persona, o toca el nombre de un personaje en la Puerta Sur. Cuando la acepte, todos los personajes de ambas cuentas compartirán la amistad.

En la parte superior de Amigos, pulsa Elegir nombre o Cambiar nombre, escribe de 1 a 24 caracteres y guarda. Todos los personajes de la cuenta comparten este nombre, y otros jugadores pueden usar el mismo. Cambiarlo no afecta al ID ni a los nombres de los personajes. Los amigos desconectados siguen mostrando su nombre e ID. Quien no tiene nombre muestra solo el ID.

## Gremios

Abre Gremio en la selección de personaje, la Plaza de la Fuente o la Puerta Sur. En el ordenador, pulsa **Alt+G**. En el móvil, en la Plaza de la Fuente, entra desde Amigos. Todos los personajes de una cuenta ocupan una sola plaza. Un gremio empieza con 12 plazas y puede llegar a 16 con la investigación.

La pestaña Miembros muestra el rango de cada miembro, con su personaje y lugar actuales o su última conexión (hora de Taiwán). Si no hay una hora registrada, muestra el último personaje usado.

Toca la fila de un miembro para ver su ID, el último personaje y las opciones de gestión que tengas. Pulsa Susurrar a la derecha para escribir a un compañero conectado o leer mensajes anteriores, aunque no seáis amigos. Los susurros sin leer ponen un punto rojo en la entrada del gremio y en Miembros.

Los sitios con [historial de chat (en chino)](docs/cloud-save.md#聊天紀錄) guardan los últimos 100 mensajes del gremio. Cada miembro solo ve los enviados desde su ingreso actual. Amigos y Gremio → Miembros comparten la misma ventana de susurros, que conserva los últimos 100 mensajes con cada jugador. Puedes leerlos tras recargar, reconectar o cambiar de dispositivo, aunque la otra persona esté desconectada. Los administradores del servidor pueden leer lo guardado. Los susurros se conservan mientras seáis amigos o del mismo gremio. Cuando terminan ambas relaciones, el servidor borra la conversación. Los susurros temporales enviados al tocar un personaje en la Puerta Sur o con /w no se guardan.

Los invitados pueden iniciar sesión desde la ventana del gremio. Se sale del personaje invitado, se sincroniza la cuenta en la selección de personaje y se vuelve a la ventana. Si aún no tienes ID de jugador, puedes elegirlo ahí.

- **Fundar un gremio**: completa el Tutorial de fundación en Gremio, en la Puerta Sur, para recibir un Emperium. Elige un emblema, escribe un nombre de 2 a 16 caracteres y confirma para gastarlo. Si escribes `/guild "nombre del gremio"` en el chat de la Puerta Sur, el nombre aparece ya rellenado. Restaurar un personaje no da otro Emperium.
- **Cambiar el nombre**: solo el líder puede escribir un nombre nuevo de 2 a 16 caracteres en Gremio → Información → Cambiar nombre del gremio. La primera vez es gratis e inmediata. Las siguientes necesitan 5 días entre cambios, y ceder el liderazgo no reinicia el plazo. Se conservan el progreso, los miembros, el emblema, los avisos y el chat. El nombre anterior queda libre, y las guerras terminadas mantienen el que tenía entonces.
- **Nivel del gremio**: todos los miembros comparten la EXP. De Lv.1 a Lv.2 hacen falta 50 puntos, y cada nivel siguiente cuesta el doble: 100, 200, 400 y 800. El máximo, Lv.6, requiere 1550 en total. Cada cuenta puede registrarse una vez al día en Gremio → Información para obtener 5 puntos. Se reinicia a medianoche en Taiwán. Cada expedición superada y sincronizada con la nube da 1 punto, hasta 5 por cuenta y día, contando todos los personajes y gremios. Pulsa «！» junto al nivel para ver las fuentes y lo obtenido hoy. En una guerra, cada captura del castillo al romper el Emperium da 10 puntos y cada enemigo derrotado 1, sin necesidad de quedarse hasta el final. La bonificación inicial del dueño y la de defensa final no dan EXP.
- **Investigación**: abre Gremio → Investigación para ver el [árbol compartido (en chino)](docs/guild-design.md#公會研發樹). Desde Lv.3 cada nivel da 1 punto, 4 en total en Lv.6. Cada mejora cuesta 1 punto. Solo el líder puede confirmarla y no se devuelve. La ampliación añade 1 plaza por nivel, hasta 4. Llamada de emergencia, Vitalidad del cristal y Recuperación del cristal tienen 1 nivel cada una. La investigación de monstruos aún no está disponible. La investigación no gasta mérito.
- **Habilidades del gremio**: el líder puede marcar Usar habilidades del gremio para un rango en Gremio → Rangos. El líder y los miembros autorizados pueden usar Llamada de emergencia desde Situación durante una guerra para revivir al instante a los miembros caídos. Todo el gremio tiene 1 uso por batalla.
- **Emblemas**: elige entre 20 diseños incluidos al fundar el gremio. Desde **Lv.2**, el líder puede pulsar Subir imagen y elegir un PNG, JPG, WebP o BMP de hasta 5 MB, moverlo y ampliarlo, revisar el emblema de 64 × 64 y la etiqueta de 20 × 20 y pulsar Aplicar. Los cambios posteriores están en Gremio → Información → Cambiar emblema, con Enviar a revisión. El emblema actual se mantiene hasta la aprobación, y un gremio nuevo muestra antes su diseño incluido. El motivo de un rechazo aparece en Información. Por debajo de Lv.2 se conservan la imagen anterior y el registro de revisión, y se muestra el diseño incluido. Al alcanzar el nivel vuelve la imagen aprobada. Desde Lv.2, guardar un diseño incluido se aplica al instante y cancela la imagen en revisión. El archivo original queda en tu dispositivo. El juego solo recibe el recorte de 64 × 64 en WebP sin pérdida, con todos los colores y transparencias.
- **Mejoras del cristal**: cada lado cuesta 1 punto, se investigan en cualquier orden y se suman mientras tengáis el castillo. Vitalidad del cristal, a la izquierda, añade un 10 % al HP máximo del Emperium. Recuperación del cristal, a la derecha, sube la recuperación predeterminada del 1 % al 2 % cada vez.
- **Ingreso**: Unirse a un gremio muestra emblema, nivel y miembros / plazas. Pulsa Solicitar ingreso para enviar la solicitud. La lista va de mayor a menor nivel y, a igual nivel, primero los más nuevos. También puedes ordenar por Más recientes, escribir el nombre completo o aceptar una invitación.
- **Revisar solicitudes**: en Gremio → Miembros → Solicitudes e invitaciones, quienes pueden reclutar pueden susurrar a un solicitante conectado o ver el equipo de su personaje actual. El solicitante puede responder desde Gremio → Solicitudes e invitaciones. Esta conversación solo existe en la pestaña actual y se borra al recargar o al terminar la solicitud.
- **Invitar**: quienes pueden reclutar ven Invitar al gremio al tocar en la Puerta Sur a un jugador sin gremio que puede recibir invitaciones. También pueden invitar desde la lista de amigos o escribir un ID de jugador en Miembros.

### Guerra de gremios de Prontera

Abre Gremio → Información y pulsa Guerra de gremios a la derecha del nombre. Por defecto empieza una batalla a cada hora en punto. El horario real, la apertura, el HP, el daño y la puntuación siguen la configuración del servidor que aparece en Situación. El servidor calcula el daño, la reducción, la evasión, la curación y los tiempos de espera. Los ataques de varios golpes se resuelven juntos. Para los efectos especiales, consulta las [reglas de la guerra (en chino)](docs/guild-design.md#同場公會戰).

**El mérito del gremio** es de todos los miembros y se acumula entre batallas. Romper el Emperium da 5 puntos, derrotar a un enemigo 1, y el gremio dueño del castillo al final recibe otros 100. Situación muestra lo ganado en esta batalla. Tras un final normal, el mérito disponible y el total aparecen sobre el botón Guerra de gremios. Se sigue acumulando con el gremio al nivel máximo. Las batallas canceladas no dan mérito.

**La puntuación de clasificación** solo decide el dueño de esa batalla. Las bonificaciones por tener el castillo al inicio y defenderlo al final no se convierten en mérito. Si el último defensor y el dueño final son distintos, el defensor recibe los puntos de clasificación y el dueño el mérito adicional.

### Capitán de expedición y grupos de tres

- Habla con el Capitán de expedición de la Puerta Sur para elegir Expedición en solitario, Grupo o Grupo rápido. En solitario usas tus niveles, dificultad, desbloqueos y partida sin terminar de siempre, y vuelves a la Puerta Sur al acabar. Si estás en un grupo, primero pregunta si quieres salir.
- Para un grupo rápido basta con elegir el mapa. La dificultad es Normal y la velocidad 3×. Parte en cuanto hay tres jugadores, o cuando dos llevan 30 segundos esperando.
- Toca el nombre de un jugador en la Puerta Sur para invitarlo al grupo o susurrarle. Entra si acepta con su personaje actual en 60 segundos. Si no tienes grupo, se crea uno.

## Publicar tu propia copia desde un fork

Puedes hacerlo todo en la web de GitHub: crea un fork, configura GitHub Pages y ejecuta Auto Sync una vez. Sigue todos los pasos en **tu propio fork**.

### 1. Crea tu fork

1. Pulsa **Fork** arriba a la derecha. En **Owner** elige tu cuenta. Puedes mantener o cambiar **Repository name**.
2. Deja marcada **Copy the main branch only** y pulsa **Create fork**.

![Botón Fork arriba a la derecha en un repositorio de GitHub](https://docs.github.com/assets/cb-34352/images/help/repository/fork-button.png)

### 2. Configura GitHub Pages

1. En la parte superior de tu fork pulsa **Settings** y después **Pages** en el menú de la izquierda.
2. En **Build and deployment**, abre el menú **Source** y elige **GitHub Actions**.

![Pestaña Settings en la parte superior de un repositorio de GitHub](https://github.com/user-attachments/assets/d8148cc3-a834-4b39-905b-039ae3b50829)

### 3. Haz el primer despliegue

Pulsa **Actions** en la parte superior de tu fork. Si GitHub avisa de que los flujos no están activados, pulsa el botón para activarlos.

![Pestaña Actions en la parte superior de un repositorio de GitHub](docs/images/github-actions-tab.png)

1. Elige **Auto Sync** a la izquierda. Si aparece desactivado, pulsa **Enable workflow**.
2. Pulsa **Run workflow**, deja `main` en **Branch** y pulsa **Run workflow** en el menú.
3. Al terminar se inicia **Deploy RO Survivors to GitHub Pages**. Ábrelo en Actions y espera la marca verde junto a **deploy**.

![Auto Sync a la izquierda de la página Actions](docs/images/github-enable-workflow.png)

### 4. Abre tu juego

Cuando el despliegue termine bien, vuelve a **Settings → Pages** y pulsa **Visit site**.

Si mantuviste el nombre del repositorio, la dirección es `https://tu-cuenta.github.io/ro-survivors-github-page/`. Si lo cambiaste, la última parte es el nombre nuevo.

![Dirección publicada y botón Visit site en GitHub Pages](https://github.com/user-attachments/assets/61e44a0a-001b-435a-8226-959319f3d812)

Los sitios HTTPS con la configuración predeterminada permiten jugar como invitado o [entrar con cuentas oficiales](#usar-cuentas-oficiales-en-otros-sitios). Si tu fork es antiguo, actualízalo primero. No hace falta pedir que lo añadan a una lista.

### ¿Cómo lo actualizo después?

Una vez activado, Auto Sync comprueba si hay cambios cada 20 minutos aproximadamente, aunque GitHub puede retrasarse. La rama `main` del proyecto solo contiene versiones publicadas. Cuando hay una nueva, Auto Sync actualiza tu `main` y vuelve a desplegar. Para hacerlo ya, ve a **Actions → Auto Sync → Run workflow**, deja `main` y ejecútalo. También puedes pulsar **Sync fork → Update branch** en **Code**, y el sitio se desplegará solo.

Para personalizar tu copia, edita `main` directamente y se desplegará automáticamente. Cuando salga una versión nueva, Auto Sync la combinará igual que Sync fork. Si choca con tus cambios, se detiene y lo indica en el registro. Nunca los sobrescribe.

### Usar tus propios recursos

Pon imágenes, sonidos y otros archivos en [`custom-assets/`](custom-assets/) con su ruta original, por ejemplo `custom-assets/cards/4001.png`. Se aplican y despliegan al hacer push. No hay que volver a empaquetar nada y no chocan con Auto Sync. Si editas archivos en `assets/` directamente, algunas pantallas seguirán mostrando las imágenes antiguas. Para añadir recursos o trasladar cambios anteriores, consulta la [guía de recursos propios (en chino)](docs/custom-assets.md).

<details>
<summary>¿Tienes un fork antiguo? Actualiza antes la herramienta de sincronización</summary>

En tu fork, ve a **Code**, pulsa **Sync fork → Update branch** y ejecuta Auto Sync como en el paso 3. La versión actual se despliega directamente desde `main`, así que ya no necesitas un permiso de despliegue para la rama `published`. Puedes conservarla o borrarla.

Las versiones antiguas comprobaban cada 6 horas. Los 20 minutos empiezan después de actualizar.

![Menú Sync fork sobre la lista de archivos de un fork](docs/images/github-sync-fork.png)

Si tus cambios chocan, resuelve primero el conflicto. No los descartes con **Discard commits**. Consulta la [guía de publicación y sincronización (en chino)](docs/ci-publication.md).

</details>

### Solución de problemas

- **No aparece Run workflow**: comprueba que Actions está activado y que **Auto Sync** está seleccionado a la izquierda.
- **Falló el despliegue**: abre la ejecución fallida para ver el motivo. Corrígelo y vuelve a ejecutar **Auto Sync → Run workflow**. Si el mensaje dice que la rama `published` no puede desplegar, tu fork aún tiene la herramienta antigua. Actualízala una vez como se explica arriba.
- **Auto Sync falló con `without workflows permission`**: tu fork aún tiene la herramienta antigua y esta versión cambió archivos de workflow, que ella no puede actualizar. Fallará en cada ejecución programada. Pulsa **Sync fork → Update branch** una vez como se explica arriba.
- **Auto Sync avisa de que cambió la configuración de automatización** (「更新了自動化設定」): GitHub no permite que un proceso automático actualice archivos de workflow por ti. Ve a **Code → Sync fork → Update branch** una vez.
- **Auto Sync dice que espera tu intervención** (「等待你處理」): cuando una versión te necesita por un conflicto o un cambio de workflow, falla y avisa una sola vez. Las siguientes ejecuciones terminan bien y lo recuerdan en el resumen. Se recupera al usar **Sync fork**.
- **El sitio muestra 404 un rato**: comprueba que deploy terminó bien, espera unos minutos y ábrelo desde **Settings → Pages → Visit site**.

Para otros casos, consulta la [guía de publicación y sincronización (en chino)](docs/ci-publication.md).

## Usar cuentas oficiales en otros sitios

1. Elige Entrar en el sitio. Puedes registrarte o restablecer la contraseña en el [sitio principal](https://ro.philforge.com/).
   - **Desde la pantalla de inicio del móvil**: elige Entrar con RO Survivors y abre el inicio de sesión oficial. Comprueba que la dirección es `ro.philforge.com` y que la dirección del sitio y el número de emparejamiento de seis dígitos coinciden en ambos lados. Después escribe tu correo y contraseña. El número solo se compara. No tienes que escribirlo ni esperar un correo. No uses un enlace de acceso que te haya enviado otra persona.
   - **Método alternativo**: desde la pantalla de inicio también puedes elegir Entrar con código por email. Recíbelo en el correo de tu cuenta oficial y escríbelo en el juego. No des el código al dueño del sitio ni a nadie más.
   - **En un navegador normal**: elige Entrar con RO Survivors. Comprueba que la ventana nueva muestra `https://ro.philforge.com/authorize.html` y escribe tu correo y contraseña. Si el navegador bloquea la ventana emergente, usa el código por correo.
2. Comprueba la dirección del sitio, lee los permisos y los riesgos, marca la casilla de que los entiendes y permite el acceso. Si entraste con contraseña desde la pantalla de inicio, cierra la página oficial cuando confirme el acceso y vuelve al juego. No recargues el juego durante el emparejamiento.
3. Tras sincronizar puedes usar los personajes, amigos, susurros y gremio del sitio principal. Los personajes de invitado del sitio se conservan. Si quieres reemplazar el progreso de la cuenta con el de invitado, exporta antes un respaldo y usa Transferir partida de invitado.

**Mantener la sesión en este navegador** está marcado por defecto. Al recargar o volver a abrir el mismo sitio en el mismo navegador se recupera la sesión si sigue siendo válida. Pasar a Invitado pausa la sincronización, y volver a Entrar la reanuda. Para dejar de entrar automáticamente, elige Partida en la nube → Cerrar sesión en ese sitio. Antes de salir, comprueba que la partida está sincronizada.

Desmárcalo en dispositivos compartidos. Si no está marcado, o el navegador bloquea el almacenamiento entre sitios, la sesión solo sirve para la página actual durante un máximo de 8 horas. Termina al recargar, cerrar la página o pasar a Invitado.

**En otros sitios, escribe susurros solo en la ventana oficial de susurros.** Se abre al pulsar Susurrar en un amigo, un miembro del gremio o un jugador de la Puerta Sur. En la Puerta Sur también puedes escribir `/w` y un espacio para elegir a alguien, o `/r` y un espacio para responder. El sitio puede mostrar avisos de mensajes sin leer, pero con la autorización oficial no puede leer susurros, borradores ni el historial. Los amigos y miembros del gremio siguen compartiendo los últimos 100 mensajes. Los susurros temporales de la Puerta Sur no se guardan.

**Autoriza solo sitios de confianza.** El dueño de un sitio puede modificar la página o imitar los campos de texto. El sitio podría leer lo que escribas en su chat normal, el chat público y el canal del gremio. También puede leer y escribir tus partidas y actuar por ti con amigos y gremios, incluido lo que permita tu rango: expulsar miembros, investigar, ceder el liderazgo o disolver el gremio.

Los dueños pueden usar el `cloud-save-config.json` predeterminado. Los sitios que ya cambiaron `allowedOrigins` también pueden usar este método. Si usas tu propio proyecto de Supabase, los jugadores y gremios quedan separados del sitio principal. [Guía de despliegue y pruebas (en chino)](docs/cloud-save.md#分站授權)

## Cuentas y partidas en la nube propias

Publica primero el juego con GitHub Pages. Necesitas la dirección de tu juego y un servicio SMTP que pueda enviar correos de verificación. Todos los pasos se hacen en el navegador. Solo editas un archivo JSON de tu fork. No hace falta cambiar el código, montar un servidor de juego ni pedir al sitio principal que permita tu dominio.

Después, los jugadores podrán registrarse con su correo, entrar, restablecer la contraseña y sincronizar personajes. **Las cuentas y las partidas en la nube se guardan en tu proyecto de Supabase**, así que los jugadores del sitio principal deben registrarse de nuevo en el tuyo. [Exporta las partidas de invitado importantes](#partidas-guardadas) antes de probar.

### 1. Crea un proyecto de Supabase

1. Entra en el [panel de Supabase](https://supabase.com/dashboard) y pulsa **New project**. Elige una organización, escribe un nombre, genera una contraseña de base de datos y guárdala bien, elige una región cercana a tus jugadores y pulsa **Create new project**.
2. Cuando el proyecto esté listo, pulsa **Connect** arriba y anota **Project URL** y **Publishable key** para el JSON. También encontrarás la [clave pública](https://supabase.com/docs/guides/getting-started/api-keys#find-your-keys) en **Settings → API Keys**.
3. En **Authentication → [Sign In / Providers](https://supabase.com/dashboard/project/_/auth/providers)**, activa **Allow new users to sign up**, **Confirm email** y el proveedor **Email**. Guarda.
4. En **Authentication → [URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration)**, pon en **Site URL** la dirección completa que abriste con **Visit site**, por ejemplo `https://alice.github.io/ro-survivors-github-page/`, y pulsa **Save changes**.

### 2. Crea las tablas de partidas e ID de jugador

En el mismo proyecto abre **SQL Editor → New query**. Abre en orden los dos archivos de la tabla, pulsa **Copy raw file** en GitHub, pega todo el contenido en SQL Editor y pulsa **Run**. Cuando el primero termine bien, abre otra consulta para el segundo.

| Orden | Archivo | Qué crea |
| --- | --- | --- |
| 1 | [server/cloud-save.sql](server/cloud-save.sql) | `ro_cloud_saves`, con el progreso de las cuentas |
| 2 | [server/player-profiles.sql](server/player-profiles.sql) | `ro_player_profiles`, con los ID de jugador |

En **Table Editor**, elige `public` y comprueba que están las dos tablas. Es normal que estén vacías. Después abre **Integrations → [Data API](https://supabase.com/dashboard/project/_/integrations/data_api/settings)** y comprueba que Data API está activada y que **Exposed schemas** incluye `public`. El juego lo necesita para leer y guardar partidas.

Ambos SQL solo permiten que cada jugador acceda a sus propios datos, así que mantén activado **Row Level Security (RLS)**. Cada uno debe ejecutarse bien una sola vez. No hay que repetirlos al actualizar el juego.

### 3. Configura el remitente y los códigos

El [servicio de correo predeterminado](https://supabase.com/docs/guides/auth/auth-smtp) de Supabase solo envía a los miembros del equipo del proyecto. Configura tu propio SMTP para que los demás reciban los códigos. Los proyectos gratuitos nuevos con ese servicio tampoco pueden editar las [plantillas de correo](https://supabase.com/docs/guides/auth/auth-email-templates).

1. Consigue de tu proveedor de correo una dirección de remitente, el host SMTP, el puerto, el usuario y la contraseña.
2. En Supabase abre **Authentication → [SMTP Settings](https://supabase.com/dashboard/project/_/auth/smtp)** y activa **Enable custom SMTP**. Escribe el remitente, el nombre que verán los jugadores y los cuatro datos SMTP. Guarda.

<details>
<summary>¿Qué pongo si uso Resend?</summary>

Sigue la [guía de Resend para Supabase](https://resend.com/docs/send-with-supabase-smtp) para verificar tu dominio y crear una API key. Si verificaste `example.com`, escribe esto en Supabase.

| Campo | Valor |
| --- | --- |
| Sender email | `noreply@example.com`, con tu dominio verificado |
| Sender name | El nombre de tu sitio |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Tu API key de Resend. Escríbela solo en la configuración SMTP de Supabase |

</details>

Después abre **Authentication → [Email Templates](https://supabase.com/dashboard/project/_/auth/templates)** y edita y guarda las dos plantillas siguientes. Los jugadores escriben un código numérico en el juego. Puedes pegar el mismo HTML en el **Body** de ambas.

| Plantilla | Cuándo la usa el juego | Asunto sugerido |
| --- | --- | --- |
| **Confirm sign up** | Registro y reenvío del código | Código de registro de RO Survivors |
| **Magic link or OTP** | Contraseña olvidada o cambio con la sesión abierta | Código de contraseña de RO Survivors |

```html
<p>Tu código de RO Survivors es <strong>{{ .Token }}</strong></p>
<p>Vuelve al juego y escríbelo. No compartas este código con nadie.</p>
```

Conserva las llaves y el punto de `{{ .Token }}`. Supabase lo cambia por el código al enviar el correo. La opción Olvidé mi contraseña del juego usa **Magic link or OTP**, así que editar solo **Reset password** no tiene efecto.

### 4. Edita tu fork y vuelve a desplegar

En **tu propio fork**, elige `main` en **Code**, entra en la carpeta `ro-survivors-frontend-2026-12-02`, abre [cloud-save-config.json](ro-survivors-frontend-2026-12-02/cloud-save-config.json) y pulsa el lápiz. **Reemplaza todo el archivo** con el ejemplo y pon tus tres valores. No conserves la dirección de correo, Turnstile ni la configuración avanzada del sitio principal.

```json
{
  "supabaseUrl": "https://your-project-ref.supabase.co",
  "publishableKey": "sb_publishable_REPLACE_ME",
  "allowedOrigins": ["https://alice.github.io"]
}
```

| Campo | Qué poner |
| --- | --- |
| `supabaseUrl` | El **Project URL** del paso 1. Conserva `https://` y no añadas `/rest/v1`. |
| `publishableKey` | La **Publishable key** del mismo proyecto. Copia toda la cadena que empieza por `sb_publishable_`. |
| `allowedOrigins` | El protocolo y el dominio que aparecen al abrir el juego. Conserva los corchetes y omite la ruta y la `/` final. Con un dominio propio, por ejemplo `["https://play.example.com"]`. |

Si tu juego está en `https://alice.github.io/ro-survivors-github-page/`, el **Site URL** de Supabase es la dirección completa, y aquí `allowedOrigins` es solo `["https://alice.github.io"]`. Esta lista decide si la página muestra el acceso a cuentas. Los datos de los jugadores los protegen los permisos de la base de datos del paso 2.

> **Este JSON es público.** Nunca pongas claves que empiecen por `sb_secret_`, `service_role`, la contraseña de la base de datos, la de SMTP ni la API key del servicio de correo.

Pulsa **Commit changes** para guardar los cambios en tu `main`. Ve a **Actions → Deploy RO Survivors to GitHub Pages**, espera la marca verde de **deploy** y abre el juego desde **Settings → Pages → Visit site**.

### 5. Prueba el registro, el acceso y la sincronización

1. Comprueba que la portada muestra Invitado, Entrar y Registro. En Registro usa un correo que pueda recibir mensajes y no sea del equipo de tu proyecto de Supabase, con una contraseña de al menos 8 caracteres. Confírmala y envía el registro.
2. Escribe en el juego el código recibido para terminar. Crea un personaje de prueba, espera a que la selección de personaje indique que la partida está sincronizada y elige Partida en la nube → Cerrar sesión.
3. Abre **la misma dirección del juego** en otro dispositivo o en una ventana privada y entra con el mismo correo y contraseña. Si ves el personaje, la subida y la descarga funcionan.
4. Para probar el restablecimiento, cierra la sesión y pulsa Olvidé mi contraseña. Escribe el mismo correo, comprueba que recibes el segundo tipo de código, pon una contraseña nueva y entra con ella.

Quienes ya tengan personajes de invitado deben entrar en el navegador donde jugaban y abrir Partida en la nube → Transferir partida de invitado. Al confirmar, el progreso de invitado reemplaza toda la partida de la cuenta y la de invitado se conserva. Consulta [Transferir partida de invitado (en chino)](docs/cloud-save.md#切換身分與轉移訪客進度).

### Preguntas sobre cuentas propias

| Problema | Qué revisar primero |
| --- | --- |
| Sigue diciendo que las cuentas llegarán pronto | Abre la dirección del juego en una ventana privada con `cloud-save-config.json` después de la última `/` y comprueba que ves lo que acabas de desplegar. Revisa las comillas, las comas, la clave pública y `allowedOrigins`. No borres todavía los datos del sitio, porque eliminaría las partidas de invitado. |
| A ti te llegan los correos y a otros no | Comprueba que el SMTP propio está activado y que el proveedor verificó el remitente. Después revisa sus registros y límites, y la carpeta de spam. |
| El correo trae un enlace y no un número | Vuelve al paso 3 y comprueba que el Body de ambas plantillas tiene `{{ .Token }}` y está guardado. Espera a que acabe la cuenta atrás y envíalo de nuevo. |
| Se puede entrar, pero no sincroniza | Comprueba que las dos tablas y Data API del paso 2, y la dirección y la clave del paso 4, son del mismo proyecto. Revisa que el archivo solo tenga los tres campos del ejemplo. En especial, no conserves `"saveProtection": true` del sitio principal. |

Esta configuración activa las cuentas, los ID de jugador y las partidas en la nube. Para añadir amigos, historial de respaldos en la nube, cambio de dispositivo o gremios, prepara antes sus tablas y servicios con las guías de [configuración avanzada (en chino)](docs/cloud-save.md#啟用) y [servicio de gremios (en chino)](docs/cloud-save.md#公會服務).

## Colaborar

El desarrollo se hace en `dev`, y `main` solo contiene versiones publicadas. Abre los pull requests contra `dev`. La comprobación falla si un PR a `main` incluye contenido del juego sin publicar.

`SHELL`, `ASSETS` y `PRECACHE` de `ro-survivors-frontend-2026-12-02/sw.js` son valores provisionales en git. `scripts/precache.py` los calcula a partir de los archivos reales: el servidor local `serve_local.py` lo hace cada vez que sirve `sw.js`, y el despliegue los escribe en la copia publicada. No hace falta actualizar `sw.js` al cambiar archivos del juego. No subas los valores calculados, porque `npm run check:light` los rechaza. Los archivos `.js`, `.css` y `.json` nuevos del primer nivel se añaden solos a la caché sin conexión.

Los textos de la interfaz se identifican por su original en chino tradicional: envuélvelos en `uiText()` y añádelos a `standalone-ui-en.js`, `standalone-ui-es.js`, `standalone-ui-ja.js` y `standalone-ui-pt-br.js`. `npm test` avisa de las traducciones que falten.

## Mods y extensiones

La [guía de extensiones (en chino)](docs/extensions.md) explica cómo registrar monstruos, oleadas individuales, botín de equipo, traducciones y eventos de escena. Incluye un mod de ejemplo desactivado por defecto. Ejecuta `npm run test:startup` para comprobarlo y medir cuánto carga la portada.

### Plaza privada P2P

Pulsa Plaza privada P2P en la portada. En una sala caben el anfitrión y 7 amigos, con grupos de hasta 3. El juego individual normal no crea conexiones P2P.

1. La plaza privada conecta directamente a los jugadores con WebRTC. Al crear un código de invitación o de respuesta, el juego obtiene tu dirección de conexión mediante Google STUN. **La otra persona puede averiguar tu IP con el código**, así que compártelo solo con gente de confianza.
2. El anfitrión crea un código de invitación y lo envía en privado a un amigo. El amigo elige entrar en la sala de un amigo, pega el código y crea una respuesta. El anfitrión la pega y conecta. Cada amigo necesita un par de códigos nuevo, y el intercambio debe terminar en dos minutos. Los códigos de la versión antigua del mod no sirven.
3. Al terminar, ambos eligen personajes con nombres distintos y entran en la Plaza de la Fuente. Toca a un amigo para invitarlo al grupo. El líder elige el mapa con el Capitán de expedición y los demás confirman. Los combates privados solo tienen chat de grupo y al acabar vuelven a la Plaza de la Fuente.
4. El anfitrión puede gestionar la sala desde la plaza para invitar a más amigos o cerrarla. Cerrar el cuadro mantiene la conexión. Cerrar la pestaña la corta. Tras una desconexión, intercambiad códigos nuevos y formad el grupo otra vez.

El anfitrión reenvía la apariencia, la posición, el nivel, la puntuación de equipo, los mensajes y los datos de combate, y puede leerlos. Algunas redes bloquean las conexiones directas. Si no podéis conectar, probad otra red y cread un código nuevo. La Puerta Sur y el grupo rápido usan el servicio público habitual.

Añade `?nop2p=1` a la dirección para desactivarlo temporalmente. Para instalar y mantener otros mods, consulta la [lista local y la interfaz de la plaza privada (en chino)](docs/extensions.md#私人廣場連線).
