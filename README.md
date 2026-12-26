# Pokémon Quetzal Database

Base de datos comunitaria para consultar información documentada de **Pokémon Quetzal**: Pokémon, objetos y habilidades, con fichas enlazadas entre sí.

> **Estado: proyecto en desarrollo.** La información se incorpora conforme se extrae y verifica dentro del fangame. Los campos sin datos confirmados se muestran como pendientes de documentar: la prioridad es mantener datos confiables, no completar la base a toda costa.

## Qué incluye

### Pokémon
- Catálogo agrupado por región (Kanto a Paldea, más un grupo "Especial"), con tarjetas que muestran número, tipos y total de estadísticas.
- Filtros por región y tipo, y orden por número, nombre o total de estadísticas.
- Ficha estilo Pokédex: sprite, tipos, altura y peso, entrada de la Pokédex, estadísticas base, captura, crecimiento, grupos huevo, habilidades y objetos equipados.
- **Línea evolutiva** con enlace a cada etapa y la condición de cada evolución, cuando está documentada.
- **Áreas de encuentro por región**: una pestaña por cada región que tenga mapa para ese Pokémon.
- **Formas alternativas** (Mega, Gigamax y regionales): no ocupan lugar en el catálogo principal. Se consultan desde la ficha de su forma base, en el panel "Formas", y las tarjetas indican cuántas tiene cada Pokémon.

### Objetos
- Catálogo por categorías (objetos, medicinas, Poké Balls, bayas, Megapiedras, cristales Z, etc.) con descripción, precio de compra y de venta.
- Dos vistas: lista compacta (por defecto) o tarjetas. El navegador recuerda la que elijas.
- Cada ficha lista los Pokémon que pueden portar el objeto y su rareza cuando está registrada.

### Habilidades
- Catálogo ordenado alfabéticamente, con índice por letra.
- Cada ficha muestra la descripción y los Pokémon que la poseen, separados por tipo de habilidad (normal, secundaria u oculta).

### Para todo el sitio
- Buscador global: encuentra Pokémon por nombre o número, además de objetos y habilidades, sin distinguir mayúsculas ni tildes. Al buscar, las formas alternativas también aparecen en los resultados.
- Navegación cruzada: desde un Pokémon se abre la ficha de sus habilidades y objetos, y desde ellos se vuelve a los Pokémon.
- Diseño unificado con un color de acento por sección: verde en Pokémon, dorado en Objetos y violeta en Habilidades.
- Diseño adaptable a móvil, foco visible con teclado, cierre de fichas con `Esc` y respeto de la preferencia de movimiento reducido.
- Historial de cambios y créditos dentro de la sección **Créditos**.

## Estructura

```text
├── index.html        # Estructura del sitio (barra superior, contenedor y modal)
├── style.css         # Diseño unificado y vista adaptable
├── script.js         # Interfaz, búsqueda, filtros, fichas, créditos y changelog
├── Pokemon.json      # Datos de Pokémon
├── Objetos.json      # Datos de objetos
├── Habilidades.json  # Datos de habilidades
└── Icono.png         # Icono del sitio
```

El sitio es HTML, CSS y JavaScript sin dependencias ni paso de compilación. Usa tipografías de Google Fonts (Inter y Sora) y carga los sprites desde el repositorio [QuetzalSprites](https://github.com/FenixAcademyTeam/QuetzalSprites), por lo que necesita conexión a internet.

## Ejecutar en local

Los datos se cargan con `fetch`, así que abrir `index.html` con doble clic no funciona. Sirve la carpeta con cualquier servidor estático:

```bash
python -m http.server 8000
```

Después abre <http://localhost:8000>. Si la información no cambia tras editar un JSON, recarga sin caché (`Ctrl + F5`).

## Rendimiento

Las listas no se dibujan completas de golpe. Se pinta un primer bloque (`CHUNK`, 60 elementos, en `script.js`) y el siguiente se añade cuando el final de la lista se acerca a la pantalla. Así el tiempo de carga depende de lo que se ve y no del tamaño de los datos, lo que permite crecer hasta las 1025 entradas de Pokémon y más.

Además:

- Las imágenes se piden solo cuando están por aparecer (`loading="lazy"`), y un sprite que falla se sustituye por un marcador.
- El texto de búsqueda de cada registro se prepara una vez al cargar los datos, y el buscador espera 150 ms tras la última tecla.
- Hay un único listener de clic por sección, no uno por tarjeta.
- El navegador omite el trabajo de las tarjetas que están fuera de pantalla (`content-visibility`).

Limitaciones a tener en cuenta:

- `Ctrl + F` del navegador solo encuentra lo que ya se dibujó. Para buscar en todo el catálogo se usa el buscador del sitio.
- Los sprites se descargan de `raw.githubusercontent.com`, que los entrega con caché corta. Si el sitio crece mucho, conviene servirlos desde el propio dominio con caché larga.
- Los JSON se descargan completos al abrir el sitio. Si `Pokemon.json` pasa de unos pocos MB, habrá que activar compresión en el hosting o dividir los datos.

## Datos

Los tres JSON son listas de objetos y se leen por **nombre de campo**, no por posición: el orden de las claves no importa y agregar campos nuevos no rompe nada. Renombrar o mover un campo existente sí requiere ajustar los helpers `pk`, `ob` y `hab` al inicio de `script.js`.

### `Pokemon.json`

| Campo | Uso |
| --- | --- |
| `No` | Número de Pokédex como texto de 4 dígitos (`"0004"`). Define la región y agrupa las formas. |
| `Pokemon` | Nombre mostrado. |
| `Mayus` | Nombre en mayúsculas. Construye la URL del sprite (`PokemonSprites/<Mayus>.png`) y debe ser único. |
| `Type1`, `Type2` | Tipos, escritos sin tildes (`Electrico`, `Psiquico`, `Dragon`). `Type2` es opcional. |
| `IMG` | Imagen del segundo tipo. |
| `PS`, `ATQ`, `DEF`, `AES`, `DES`, `VEL` | Estadísticas base. |
| `H1`, `H2`, `H.O` | Habilidad normal, secundaria y oculta (`"H": { "O": "Nombre" }`). `H2` y `H` son opcionales. |
| `OBJ`, `OBJ 2` | Objetos que puede portar, por nombre. |
| `PKM` | Categoría de la Pokédex ("Lagartija"). |
| `ALT`, `PESO` | Altura y peso con su unidad. |
| `Descripcion` | Entrada de la Pokédex. |
| `%CAP`, `CREC` | Dificultad de captura y velocidad de crecimiento. |
| `ECLO`, `ECLO2` | Grupos huevo. |
| `Kanto`, `Johto`, `Hoenn`, `Sinnoh`, `Unova`, `Kalos`, `Alola`, `Galar`, `Paldea`... | Mapa del área de encuentro en esa región: una URL o una lista de URLs (ver "Áreas por región"). Cada región que aparezca genera una pestaña en la ficha. |
| `Base`, `Evo1`, `Evo2` | Línea evolutiva: primera, segunda y tercera etapa (ver "Líneas evolutivas"). |
| `AREA`, `AREA2` | Formato anterior de las áreas. Se siguen leyendo, pero conviene migrarlas a regiones. |
| `MINI` | URL del minisprite. |

**Formas alternativas.** Una entrada se considera forma de otro Pokémon cuando **comparte el mismo `No` y su nombre contiene el nombre de la forma base**: `Mega Charizard X`, `Charizard Gigamax` o `Meowth Galar` pertenecen a `Charizard` y `Meowth`. Para que la agrupación funcione, conserva esa convención de nombres y asegúrate de que la forma tenga el mismo `No` que su base.

**Áreas por región.** Cada región con mapa es una clave del Pokémon cuyo valor es la imagen del área, o una lista si hay varias:

```json
"Hoenn": "https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/Areas/0001.png",
"Kanto": [
  "https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/Areas/0001.png",
  "https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/Areas/0001-1.png"
]
```

- Las regiones de la lista `REGIONES` de `script.js` se reconocen siempre y se ordenan según esa lista. Escribe la clave exactamente como el nombre de la región.
- Una región nueva se detecta sola si su valor es una imagen dentro de la carpeta `/Areas/`; aparece con el nombre de la clave. Para darle un color propio, añádela a `REGIONES`.
- Si el Pokémon solo tiene `AREA` y `AREA2`, la ficha los muestra como antes, sin pestañas. Si tiene ambos formatos, los antiguos aparecen en una pestaña "General".
- Un Pokémon sin ninguna de estas claves no muestra el panel.

**Líneas evolutivas.** `Base`, `Evo1` y `Evo2` describen las etapas de la línea completa, y se repiten en cada Pokémon de la misma línea:

```json
"Base": "Bulbasaur",
"Evo1": "Ivysaur al nivel 16",
"Evo2": "Venusaur al nivel 32"
```

- El nombre debe ir primero y coincidir con el nombre de una entrada de `Pokemon.json` para que la etapa tenga enlace; lo que sigue se muestra como condición de la evolución.
- Si una etapa tiene varias opciones (como Eevee), sepáralas con `;` o `|`: `"Evo1": "Vaporeon con Piedra Agua; Jolteon con Piedra Trueno"`.
- La ficha resalta la etapa del Pokémon que estás viendo. Con una sola etapa, o sin ninguna, el panel no se muestra.

### `Objetos.json`

| Campo | Uso |
| --- | --- |
| `No` | Número del objeto. Su rango decide la categoría (ver abajo). |
| `Name` | Nombre mostrado. |
| `Mayus` | Nombre en mayúsculas. |
| `IMG` | URL de la imagen del objeto. |
| `Descripcion` | Descripción corta. |
| `VENTA`, `COMPRA` | Precios, por ejemplo `"$350"`. |

Las categorías se definen por rango de `No` en `CATEGORIAS_OBJETOS` dentro de `script.js`: Objetos (1–128), Medicinas (129–172), Poké Balls (173–199), Bayas (200–267), Entrenamiento (268–328), Evolución y formas (329–429), Batalla (430–545), Megapiedras (546–639), Cristales Z (640–674), Teralitos (675–694) y Objetos clave (695–770). Si agregas objetos más allá del 770, amplía ese último rango o crea una categoría nueva.

### `Habilidades.json`

| Campo | Uso |
| --- | --- |
| `Habilidad` | Nombre mostrado. |
| `Descripcion` | Descripción corta. |

### Los enlaces dependen de los nombres

Las fichas se conectan comparando texto, sin distinguir mayúsculas de minúsculas. Por eso:

- Los nombres en `H1`, `H2` y `H.O` de cada Pokémon deben coincidir **exactamente** con `Habilidad` en `Habilidades.json`.
- Los nombres en `OBJ` y `OBJ 2` deben coincidir exactamente con `Name` en `Objetos.json`.

Si un nombre tiene una errata, la ficha se mostrará sin enlace o sin el Pokémon portador. Cuando algo no aparece donde debería, lo primero que hay que revisar es la ortografía.

## Actualizar la base

1. Extrae y verifica la información dentro del juego.
2. Añádela al JSON correspondiente manteniendo los nombres de campos existentes.
3. Revisa que los nombres de habilidades y objetos coincidan con los de sus propios JSON.
4. Comprueba en un servidor local que el sitio carga y que las fichas nuevas se ven bien.
5. Registra los cambios relevantes en `infoExtra.changelog` al inicio de `script.js`, con versión, fecha y lista de cambios.

No se deben completar campos con suposiciones: un dato pendiente es preferible a un dato dudoso.

## Créditos

- Juego: TenmaRH, creador de Pokémon Quetzal.
- Base de datos: Fénix Academy Team.

El detalle de créditos y el historial completo de versiones están en la sección **Créditos** del sitio.

## Aviso

Proyecto comunitario sin fines de lucro y no afiliado a Nintendo, Game Freak ni Creatures Inc. Pokémon y sus nombres son marcas de sus respectivos propietarios. Pokémon Quetzal es un fangame creado por TenmaRH.
