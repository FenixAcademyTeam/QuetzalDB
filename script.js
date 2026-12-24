let pokemonData = [];
let objetosData = [];
let habilidadesData = [];
let currentTab = 'home';
const pokemonFilters = { region: '', type: '', order: 'number' };
let abilityLetter = '';
// Formas alternativas (Mega, Gigamax, regionales...): comparten número con su forma base
let formParent = new Map();   // forma -> forma de la que deriva
let formChildren = new Map(); // forma base -> [formas]

// Datos de Créditos y Changelog (Fácil de editar aquí mismo)
const infoExtra = {
  creditos: [
    { rol: "Creador de Pokémon Quetzal", nombre: "TenmaRH", link: "https://pastebin.com/ncvkGPQJ" },
    { rol: "Equipo de la Database", nombre: "Fenix Academy Team", link: "#" }
  ],
  changelog: [
    { version: "v2.4", fecha: "24 de Diciembre, 2026", cambios: ["Rendimiento: las listas se dibujan por bloques mientras se hace scroll, así que el tiempo de carga ya no crece con el número de registros (preparado para las 1025 entradas de Pokémon).", "Imágenes con carga diferida, buscador con índice y pausa al escribir, y búsqueda sin distinguir tildes.", "Objetos estrena vista de lista compacta (por defecto) con opción de tarjetas."] },
    { version: "v2.3", fecha: "29 de Noviembre, 2026", cambios: ["La ficha de Pokémon recupera el estilo Pokédex: pantalla con escáner, luces, barras de estadísticas segmentadas y brillo según el tipo."] },
    { version: "v2.2", fecha: "29 de Noviembre, 2026", cambios: ["Las formas Mega, Gigamax y regionales ya no aparecen en el catálogo principal: se consultan desde la ficha de su forma base.", "Las tarjetas indican cuántas formas tiene cada Pokémon y la búsqueda sigue encontrando todas."] },
    { version: "v2.1", fecha: "28 de Noviembre, 2026", cambios: ["Nuevo diseño unificado: navegación superior y estilo común en Pokémon, Objetos y Habilidades.", "Fichas de detalle con la misma estructura y un color de acento por sección.", "Se retiró el menú lateral; las regiones se filtran desde la propia Pokédex."] },
    { version: "v2.0", fecha: "12 de Agosto, 2026", cambios: ["Nueva portada con accesos directos a los catálogos y estado de desarrollo del proyecto.", "Filtros para la Pokédex por región, tipo y orden de consulta.", "Mejoras de accesibilidad y navegación: foco visible, cierre de fichas con Escape y diseño adaptable.", "Fichas de Pokémon y documentación del repositorio actualizadas para una consulta más clara."] },
    { version: "v1.9", fecha: "29 de Julio, 2026", cambios: ["Los archivos de datos adoptaron nombres de campos descriptivos.", "Se actualizaron las referencias internas para mantener la compatibilidad y facilitar el mantenimiento."] },
    { version: "v1.8", fecha: "20 de Julio, 2026", cambios: ["Se añadieron áreas de encuentro a las fichas que ya cuentan con ese dato.", "El mapa de encuentro se muestra automáticamente solo cuando está documentado."] },
    { version: "v1.7", fecha: "19 de Julio, 2026", cambios: ["Se creó la página de inicio y se renovaron las tarjetas de Pokémon, objetos y habilidades.", "Las tarjetas de Pokémon muestran número, tipos y total de estadísticas al pasar el cursor.", "Se añadió una textura sutil al fondo para dar mayor profundidad visual."] },
    { version: "v1.6", fecha: "16 de Junio, 2026", cambios: ["Se añadieron descripciones estilo Pokédex a las fichas de Pokémon.", "El archivo de datos de Pokémon se actualizó con el nuevo campo de descripción."] },
    { version: "v1.5", fecha: "16 de Junio, 2026", cambios: ["Se rediseñaron el encabezado, la navegación y el buscador principal.", "Los contadores de Pokémon, objetos y habilidades se actualizan con los datos cargados."] },
    { version: "v1.4", fecha: "12 de Junio, 2026", cambios: ["Los objetos de las fichas de Pokémon ahora abren su propio detalle.", "Cada objeto muestra los Pokémon que pueden portarlo y su rareza cuando está registrada."] },
    { version: "v1.3", fecha: "11 de Junio, 2026", cambios: ["Se añadió el catálogo de habilidades con buscador.", "Cada habilidad muestra los Pokémon que la poseen y su tipo de habilidad."] },
    { version: "v1.2", fecha: "11 de Junio, 2026", cambios: ["Se renovó el diseño de las fichas de detalle de Pokémon y objetos.", "Se mejoró la visualización de objetos portados y los encabezados por tipo."] },
    { version: "v1.1", fecha: "10 de Junio, 2026", cambios: ["Se añadieron créditos e historial de cambios.", "Se reorganizó la información de captura y crecimiento en la ficha de Pokémon."] },
    { version: "v1.0", fecha: "09 de Junio, 2026", cambios: ["Lanzamiento inicial de la base de datos.", "Buscador disponible para Pokémon y objetos."] }
  ]
};

const typeColors = {
  "Planta": "#4CAF50", "Fuego": "#FF5722", "Agua": "#2196F3", "Electrico": "#FFEB3B",
  "Hielo": "#81D4FA", "Lucha": "#D32F2F", "Veneno": "#9C27B0", "Tierra": "#E67E22",
  "Volador": "#81D4FA", "Psiquico": "#E91E63", "Bicho": "#8BC34A", "Roca": "#A1887F",
  "Fantasma": "#9575CD", "Dragon": "#5C6BC0", "Siniestro": "#8D6E63", "Acero": "#78909C",
  "Hada": "#FF80AB", "Normal": "#9E9E9E"
};

const BASE = 'https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/';

// Helpers para abstraer los nuevos nombres de campos
const pk = {
  nombre:   p => p.Pokemon,
  mayus:    p => p.Mayus,
  num:      p => p.No,
  sprite:   p => BASE + 'PokemonSprites/' + p.Mayus + '.png',
  mini:     p => p.MINI,
  tipo1:    p => p.Type1 || '',
  tipo2:    p => p.Type2 || '',
  tipo1img: p => p.Type1 ? BASE + 'Tipos/' + p.Type1 + '.png' : '',
  tipo2img: p => p.IMG || '',          // IMG = imagen del tipo 2
  desc:     p => p.Descripcion || '',
  ps:       p => p.PS,
  atq:      p => p.ATQ,
  def:      p => p.DEF,
  aes:      p => p.AES,
  des:      p => p.DES,
  vel:      p => p.VEL,
  cat:      p => p.PKM,
  alt:      p => p.ALT,
  peso:     p => p.PESO,
  cap:      p => p['%CAP'],
  crec:     p => p.CREC,
  obj1:     p => p.OBJ,
  obj2:     p => p['OBJ 2'],
  h1:       p => p.H1,
  h2:       p => p.H2,
  hoculta:  p => p.H && p.H.O ? p.H.O : null,
  eclo1:    p => p.ECLO,
  eclo2:    p => p.ECLO2,
  area:     p => p.AREA || null,
  area2:    p => p.AREA2 || null,
};

const ob = {
  num:    o => o.No,
  nombre: o => o.Name,
  mayus:  o => o.Mayus,
  sprite: o => o.IMG,
  desc:   o => o.Descripcion,
  venta:  o => o.VENTA,
  compra: o => o.COMPRA,
};

const hab = {
  nombre: h => h.Habilidad,
  desc:   h => h.Descripcion,
};


// Una entrada es forma alternativa si comparte número con otra y su nombre contiene
// el nombre de esa otra (Mega Charizard X, Meowth Galar...). Así Starmie, que en los
// datos comparte número con Staryu, sigue contando como Pokémon aparte.
function buildFormMap() {
  formParent = new Map();
  formChildren = new Map();
  const byNum = {};
  pokemonData.forEach(p => { (byNum[pk.num(p)] ||= []).push(p); });
  Object.values(byNum).forEach(group => {
    if (group.length < 2) return;
    group.forEach(p => {
      const name = ' ' + pk.nombre(p) + ' ';
      const parent = group
        .filter(q => q !== p && name.includes(' ' + pk.nombre(q) + ' '))
        .sort((a, b) => pk.nombre(a).length - pk.nombre(b).length)[0];
      if (parent) formParent.set(p, parent);
    });
  });
  formParent.forEach((_, p) => {
    const root = getFormRoot(p);
    if (!formChildren.has(root)) formChildren.set(root, []);
    formChildren.get(root).push(p);
  });
}

function getFormRoot(p) {
  let root = p;
  while (formParent.has(root)) root = formParent.get(root);
  return root;
}

// Forma base primero, luego sus formas alternativas
function getFormFamily(p) {
  const root = getFormRoot(p);
  return [root, ...(formChildren.get(root) || [])];
}

async function loadData() {
  try {
    const [pokemonRes, objetosRes, habilidadesRes] = await Promise.all([
      fetch('Pokemon.json'),
      fetch('Objetos.json'),
      fetch('Habilidades.json')
    ]);
    
    const pokemonJson = await pokemonRes.json();
    const objetosJson = await objetosRes.json();
    const habilidadesJson = await habilidadesRes.json();
    
    pokemonData = pokemonJson;
    objetosData = objetosJson;
    habilidadesData = habilidadesJson;
    buildFormMap();
    buildIndexes();

    // Contadores de la navegación
    document.getElementById('countPokemon').textContent = pokemonData.length;
    document.getElementById('countObjetos').textContent = objetosData.length;
    document.getElementById('countHabilidades').textContent = habilidadesData.length;

    setNavVisibility('home');
    renderHome();
  } catch (e) {
    console.error("Error cargando archivos:", e);
    resultsDiv.innerHTML = '<p style="color:red; text-align:center;">Error al cargar los datos. Verifica los archivos JSON.</p>';
  }
}

const searchInput = document.getElementById('search');
const resultsDiv = document.getElementById('results');
const modal = document.getElementById('detailModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close');
let lastFocusedElement = null;

function setNavVisibility(tab) {
  // El acento de color de cada sección se define en CSS con body[data-tab]
  document.body.dataset.tab = tab;
  if (tab !== 'habilidades') abilityLetter = '';
  // Inicio y Créditos no tienen buscador
  searchInput.parentElement.hidden = (tab === 'home' || tab === 'creditos');
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

loadData();

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => goToTab(btn.dataset.tab));
});
document.getElementById('brandHome')?.addEventListener('click', () => goToTab('home'));

// =====================================================================
// Búsqueda, índices y motor de listas
// Pensado para crecer: el coste de pintar una lista depende de lo que se ve
// en pantalla, no del número total de registros.
// =====================================================================
const CHUNK = 60; // tarjetas o filas que se dibujan cada vez que se acerca el final

// Texto sin tildes ni mayúsculas, para buscar "pokemon" y encontrar "Pokémon"
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');

let pokemonIndex = new Map();   // Pokémon -> posición en pokemonData
let objetoIndex = new Map();
let habilidadIndex = new Map();
let searchText = new Map();     // registro -> texto normalizado de búsqueda
let mainPokemon = [];           // Pokémon que no son formas alternativas
let allTypes = [];
let abilityCountsCache = null;

// Se calcula una sola vez al cargar los datos, no en cada pulsación de tecla
function buildIndexes() {
  pokemonIndex = new Map(); objetoIndex = new Map(); habilidadIndex = new Map(); searchText = new Map();
  abilityCountsCache = null;
  pokemonData.forEach((p, i) => {
    pokemonIndex.set(p, i);
    searchText.set(p, norm([pk.nombre(p), pk.num(p), pk.tipo1(p), pk.tipo2(p), pk.cat(p), pk.h1(p), pk.h2(p),
      pk.hoculta(p), pk.obj1(p), pk.obj2(p), pk.eclo1(p), pk.eclo2(p), pk.desc(p)].filter(Boolean).join(' ')));
  });
  objetosData.forEach((o, i) => {
    objetoIndex.set(o, i);
    searchText.set(o, norm([ob.num(o), ob.nombre(o), ob.desc(o), ob.compra(o), ob.venta(o)].filter(Boolean).join(' ')));
  });
  habilidadesData.forEach((h, i) => {
    habilidadIndex.set(h, i);
    searchText.set(h, norm(hab.nombre(h) + ' ' + hab.desc(h)));
  });
  mainPokemon = pokemonData.filter(p => !formParent.has(p));
  allTypes = [...new Set(pokemonData.flatMap(p => [pk.tipo1(p), pk.tipo2(p)]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'es'));
}

// Pequeña pausa al escribir: no se redibuja en cada tecla
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => filterCurrentTab(searchInput.value.toLowerCase().trim()), 150);
});

// Un solo listener para todas las tarjetas, filas y cabeceras de grupo
function openItem(el) {
  const [kind, idx] = el.dataset.item.split(':');
  if (kind === 'p') showPokemonDetail(pokemonData[idx]);
  else if (kind === 'o') showObjectDetail(objetosData[idx]);
  else if (kind === 'h') showHabilidadDetail(habilidadesData[idx]);
}

function toggleGroup(header) {
  const open = header.getAttribute('aria-expanded') !== 'false';
  header.setAttribute('aria-expanded', String(!open));
  const chevron = header.querySelector('.region-chevron, .object-category-chevron');
  if (chevron) chevron.textContent = open ? '▸' : '▾';
  if (header.nextElementSibling) header.nextElementSibling.style.display = open ? 'none' : '';
}

resultsDiv.addEventListener('click', e => {
  const toggle = e.target.closest('[data-toggle]');
  if (toggle) return toggleGroup(toggle);
  const view = e.target.closest('[data-view]');
  if (view) return setObjectView(view.dataset.view);
  const item = e.target.closest('[data-item]');
  if (item) openItem(item);
});
resultsDiv.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target.closest('[data-item], [data-toggle]');
  // Los <button> ya responden solos a Enter y Espacio
  if (!el || el !== e.target || el.tagName === 'BUTTON') return;
  e.preventDefault();
  el.click();
});

// Si un sprite no carga, se muestra un marcador en lugar del icono roto
const IMG_FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="5" fill="none" stroke="#5f6c84" stroke-width="2" stroke-dasharray="3 3"/><text x="16" y="21" text-anchor="middle" font-size="13" font-family="sans-serif" fill="#5f6c84">?</text></svg>');
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || img.dataset.failed || img.hasAttribute('onerror')) return;
  img.dataset.failed = '1';
  img.src = IMG_FALLBACK;
}, true);

// Dibuja grupos de elementos por bloques. Se añade el siguiente bloque cuando el
// final de la lista se acerca a la pantalla. groups: [{ headHtml?, gridClass, items }]
let listDisposers = [];
function disposeLists() {
  listDisposers.forEach(fn => fn());
  listDisposers = [];
}

function mountGroups(container, groups, itemHtml, chunk = CHUNK) {
  disposeLists();
  let gi = 0, ii = 0, grid = null;
  const sentinel = document.createElement('div');
  sentinel.className = 'list-sentinel';
  sentinel.setAttribute('aria-hidden', 'true');
  container.appendChild(sentinel);
  const done = () => gi >= groups.length;

  function addChunk() {
    let budget = chunk;
    while (budget > 0 && !done()) {
      const g = groups[gi];
      if (!grid) {
        sentinel.insertAdjacentHTML('beforebegin', (g.headHtml || '') + `<div class="${g.gridClass}"></div>`);
        grid = sentinel.previousElementSibling;
      }
      const slice = g.items.slice(ii, ii + budget);
      grid.insertAdjacentHTML('beforeend', slice.map(it => itemHtml(it)).join(''));
      ii += slice.length;
      budget -= slice.length;
      if (ii >= g.items.length) { gi++; ii = 0; grid = null; }
    }
  }

  addChunk();
  if (done()) { sentinel.remove(); return; }
  if (!('IntersectionObserver' in window)) {
    while (!done()) addChunk();
    sentinel.remove();
    return;
  }
  const io = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    addChunk();
    if (done()) { io.disconnect(); sentinel.remove(); return; }
    io.unobserve(sentinel);   // se vuelve a evaluar por si el final sigue a la vista
    io.observe(sentinel);
  }, { rootMargin: '900px 0px' });
  io.observe(sentinel);
  listDisposers.push(() => io.disconnect());
}

// Vista de Objetos: lista compacta (por defecto) o tarjetas
let objectView = 'list';
try {
  const saved = localStorage.getItem('quetzal.objectView');
  if (saved === 'list' || saved === 'cards') objectView = saved;
} catch (_) { /* el navegador puede bloquear el almacenamiento */ }

function setObjectView(view) {
  if (view !== 'list' && view !== 'cards') return;
  objectView = view;
  try { localStorage.setItem('quetzal.objectView', view); } catch (_) {}
  filterCurrentTab(searchInput.value.toLowerCase().trim());
}

function closeModal() {
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lastFocusedElement?.focus();
}

function openModal() {
  if (modal.style.display !== 'block') lastFocusedElement = document.activeElement;
  modal.style.display = 'block';
  modal.scrollTop = 0;
  modalBody.scrollTop = 0;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const modalTitle = modalBody.querySelector('h2');
  if (modalTitle) modalTitle.id = 'modalTitle';
  closeBtn.focus();
}

closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.style.display === 'block') closeModal();
});

function renderCurrentTab() {
  disposeLists();
  if (currentTab === 'home') renderHome();
  else if (currentTab === 'pokemon') renderPokemonCatalog();
  else if (currentTab === 'objetos') renderObjects(objetosData);
  else if (currentTab === 'habilidades') renderHabilidades(habilidadesData);
  else renderCreditsAndChangelog();
}

function filterCurrentTab(term) {
  if (!term) return renderCurrentTab();
  const q = norm(term);
  if (currentTab === 'pokemon') {
    renderPokemonCatalog();
  } else if (currentTab === 'objetos') {
    renderObjects(objetosData.filter(o => searchText.get(o).includes(q)));
  } else if (currentTab === 'habilidades') {
    renderHabilidades(habilidadesData.filter(h => searchText.get(h).includes(q)));
  }
}

const REGIONES = [
  { nombre: 'Kanto',   inicio: 1,   fin: 151,  color: '#E53935' },
  { nombre: 'Johto',   inicio: 152, fin: 251,  color: '#FB8C00' },
  { nombre: 'Hoenn',   inicio: 252, fin: 386,  color: '#43A047' },
  { nombre: 'Sinnoh',  inicio: 387, fin: 493,  color: '#1E88E5' },
  { nombre: 'Unova',   inicio: 494, fin: 649,  color: '#757575' },
  { nombre: 'Kalos',   inicio: 650, fin: 721,  color: '#E91E63' },
  { nombre: 'Alola',   inicio: 722, fin: 809,  color: '#FF7043' },
  { nombre: 'Galar',   inicio: 810, fin: 905,  color: '#7B1FA2' },
  { nombre: 'Paldea',  inicio: 906, fin: 1025, color: '#00838F' },
  { nombre: 'Especial',inicio: 0,   fin: 0,    color: '#546E7A' },
];

const CATEGORIAS_OBJETOS = [
  { nombre: 'Objetos', inicio: 1, fin: 128, color: '#90A4AE' },
  { nombre: 'Medicinas', inicio: 129, fin: 172, color: '#EF5350' },
  { nombre: 'Poké Balls', inicio: 173, fin: 199, color: '#E53935' },
  { nombre: 'Bayas', inicio: 200, fin: 267, color: '#AB47BC' },
  { nombre: 'Entrenamiento', inicio: 268, fin: 328, color: '#42A5F5' },
  { nombre: 'Evolución y formas', inicio: 329, fin: 429, color: '#7E57C2' },
  { nombre: 'Batalla', inicio: 430, fin: 545, color: '#FF7043' },
  { nombre: 'Megapiedras', inicio: 546, fin: 639, color: '#EC407A' },
  { nombre: 'Cristales Z', inicio: 640, fin: 674, color: '#FDD835' },
  { nombre: 'Teralitos', inicio: 675, fin: 694, color: '#26A69A' },
  { nombre: 'Objetos clave', inicio: 695, fin: 770, color: '#FFB300' },
];

function getRegion(numStr) {
  const n = parseInt(numStr);
  if (!n) return REGIONES[REGIONES.length - 1];
  return REGIONES.find(r => r.inicio > 0 && n >= r.inicio && n <= r.fin) || REGIONES[REGIONES.length - 1];
}

function pokemonCardHtml(p) {
  const type1 = pk.tipo1(p), type2 = pk.tipo2(p);
  const color1 = typeColors[type1] || '#5f8aa0';
  const color2 = typeColors[type2] || color1;
  const total = getPokemonStatTotal(p);
  const pct = Math.min(100, Math.round(total / 720 * 100));
  const nForms = (formChildren.get(p) || []).length;
  const num = String(pk.num(p) ?? '').padStart(3, '0');
  return `
    <div class="card pokemon-card" role="button" tabindex="0" data-item="p:${pokemonIndex.get(p)}">
      <span class="card-number">No. ${num}</span>
      ${nForms ? `<span class="card-forms">+${nForms} ${nForms === 1 ? 'forma' : 'formas'}</span>` : ''}
      <div class="card-stage">
        <img src="${pk.sprite(p)}" alt="${attr(pk.nombre(p))}" loading="lazy" decoding="async">
      </div>
      <h3>${pk.nombre(p)}</h3>
      <div class="types">
        ${type1 ? `<span class="type-pill" style="--tc:${color1}">${type1}</span>` : ''}
        ${type2 ? `<span class="type-pill" style="--tc:${color2}">${type2}</span>` : ''}
      </div>
      <div class="card-total"><span>Total</span><strong>${total}</strong></div>
      <div class="card-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    </div>`;
}

function getPokemonStatTotal(p) {
  return [pk.ps(p), pk.atq(p), pk.def(p), pk.aes(p), pk.des(p), pk.vel(p)]
    .reduce((sum, value) => sum + (parseInt(value) || 0), 0);
}

function renderPokemonCatalog() {
  const query = searchInput.value.toLowerCase().trim();
  const qn = norm(query);
  const mainList = mainPokemon;
  const formsTotal = pokemonData.length - mainList.length;
  const availableTypes = allTypes;
  let pokemons = pokemonData.filter(p => {
    // Las formas se ven en la ficha de su forma base; solo aparecen aquí al buscar
    if (formParent.has(p) && !query) return false;
    const matchesSearch = !qn || searchText.get(p).includes(qn);
    const matchesRegion = !pokemonFilters.region || getRegion(pk.num(p)).nombre === pokemonFilters.region;
    const matchesType = !pokemonFilters.type || pk.tipo1(p) === pokemonFilters.type || pk.tipo2(p) === pokemonFilters.type;
    return matchesSearch && matchesRegion && matchesType;
  });
  pokemons.sort((a, b) => {
    if (pokemonFilters.order === 'name') return pk.nombre(a).localeCompare(pk.nombre(b), 'es');
    if (pokemonFilters.order === 'stats') return getPokemonStatTotal(b) - getPokemonStatTotal(a);
    return (parseInt(pk.num(a)) || 0) - (parseInt(pk.num(b)) || 0);
  });

  const regionCounts = {};
  mainList.forEach(p => { const r = getRegion(pk.num(p)).nombre; regionCounts[r] = (regionCounts[r] || 0) + 1; });
  const countText = query
    ? `<strong>${pokemons.length}</strong> de ${pokemonData.length} registros, formas incluidas`
    : `<strong>${pokemons.length}</strong> de ${mainList.length} Pokémon${formsTotal ? `, más ${formsTotal} formas en sus fichas` : ''}`;

  resultsDiv.innerHTML = `
    <section class="pokemon-catalog" aria-label="Pokédex">
      <div class="page-head">
        <div>
          <h2>Pokémon</h2>
          <p class="page-count" aria-live="polite">${countText}</p>
        </div>
        <div class="catalog-filters">
          <label>Tipo<select id="filterType"><option value="">Todos los tipos</option>${availableTypes.map(type => `<option value="${type}" ${pokemonFilters.type === type ? 'selected' : ''}>${type}</option>`).join('')}</select></label>
          <label>Ordenar por<select id="filterOrder"><option value="number" ${pokemonFilters.order === 'number' ? 'selected' : ''}>Número</option><option value="name" ${pokemonFilters.order === 'name' ? 'selected' : ''}>Nombre</option><option value="stats" ${pokemonFilters.order === 'stats' ? 'selected' : ''}>Estadísticas base</option></select></label>
          <button type="button" class="filter-reset" id="resetPokemonFilters">Limpiar filtros</button>
        </div>
      </div>
      <div class="dex-regions" role="group" aria-label="Filtrar por región">
        <button type="button" class="dex-region ${!pokemonFilters.region ? 'active' : ''}" data-region="" style="--rc:#36e6ff">Todas <small>${mainList.length}</small></button>
        ${REGIONES.filter(r => r.inicio > 0).map(r => `
          <button type="button" class="dex-region ${pokemonFilters.region === r.nombre ? 'active' : ''}" data-region="${r.nombre}" style="--rc:${r.color}">${r.nombre} <small>${regionCounts[r.nombre] || 0}</small></button>
        `).join('')}
      </div>
      <div id="pokemonResults" class="pokemon-results"></div>
    </section>
  `;

  document.getElementById('filterType').addEventListener('change', e => { pokemonFilters.type = e.target.value; renderPokemonCatalog(); });
  document.getElementById('filterOrder').addEventListener('change', e => { pokemonFilters.order = e.target.value; renderPokemonCatalog(); });
  document.querySelectorAll('.dex-region').forEach(btn => {
    btn.addEventListener('click', () => {
      pokemonFilters.region = btn.dataset.region || '';
      renderPokemonCatalog();
    });
  });
  document.getElementById('resetPokemonFilters').addEventListener('click', () => {
    pokemonFilters.region = ''; pokemonFilters.type = ''; pokemonFilters.order = 'number'; searchInput.value = '';
    renderPokemonCatalog();
  });
  renderResults(pokemons, document.getElementById('pokemonResults'), Boolean(query || pokemonFilters.region || pokemonFilters.type || pokemonFilters.order !== 'number'));
}

function renderResults(pokemons, container = resultsDiv, showFlat = false) {
  container.innerHTML = '';
  if (pokemons.length === 0) {
    container.innerHTML = '<p class="catalog-empty">No se encontraron Pokémon con estos filtros.</p>';
    return;
  }

  // Si hay búsqueda activa o pocos resultados, mostrar sin agrupar
  if (showFlat || pokemons.length < 20) {
    mountGroups(container, [{ gridClass: 'results-grid', items: pokemons }], pokemonCardHtml);
    return;
  }

  // Agrupar por región
  const grupos = {};
  pokemons.forEach(p => {
    const r = getRegion(pk.num(p));
    if (!grupos[r.nombre]) grupos[r.nombre] = { region: r, items: [] };
    grupos[r.nombre].items.push(p);
  });

  mountGroups(container, Object.values(grupos).map(({ region, items }) => ({
    gridClass: 'region-grid',
    items,
    headHtml: `
      <div class="region-header" role="button" tabindex="0" aria-expanded="true" data-toggle>
        <span class="region-stripe" style="--rc:${region.color};"></span>
        <span class="region-name">${region.nombre}</span>
        <span class="region-count">${items.length} reg.</span>
        <span class="region-chevron" aria-hidden="true">▾</span>
      </div>`
  })), pokemonCardHtml);
}

function pageHead(title, shown, total, unit, tools = '') {
  const count = shown === total
    ? `<strong>${total}</strong> ${unit}`
    : `<strong>${shown}</strong> de ${total} ${unit}`;
  return `<div class="page-head"><div><h2>${title}</h2><p class="page-count" aria-live="polite">${count}</p></div>${tools ? `<div class="page-tools">${tools}</div>` : ''}</div>`;
}

// Un precio válido contiene al menos un dígito (evita mostrar "—" o "-" como precio)
const hasPrice = v => v !== undefined && v !== null && /\d/.test(String(v));

function objectCardHtml(o) {
  const compra = ob.compra(o), venta = ob.venta(o);
  const d = ob.desc(o) || '';
  const desc = d.length > 72 ? d.slice(0, 72) + '…' : d;
  return `
    <div class="shop-item" role="button" tabindex="0" data-item="o:${objetoIndex.get(o)}">
      <div class="shop-display">
        <span class="shop-item-num">#${ob.num(o)}</span>
        <img src="${ob.sprite(o)}" alt="" loading="lazy" decoding="async">
      </div>
      <div class="shop-label">
        <h3>${ob.nombre(o)}</h3>
        ${desc ? `<p class="shop-desc">${desc}</p>` : ''}
        <div class="shop-price">
          ${hasPrice(compra)
            ? `<span class="shop-price-buy" title="Precio de compra"><i class="shop-coin" aria-hidden="true"></i>${compra}</span>`
            : `<span class="shop-price-buy is-na">No se vende</span>`}
          <span class="shop-price-sell">${hasPrice(venta) ? `Venta<br><b>${venta}</b>` : 'Sin venta'}</span>
        </div>
      </div>
    </div>`;
}

function objectRowHtml(o) {
  const compra = ob.compra(o), venta = ob.venta(o);
  const d = ob.desc(o) || '';
  return `
    <div class="obj-row" role="button" tabindex="0" data-item="o:${objetoIndex.get(o)}">
      <img class="obj-icon" src="${ob.sprite(o)}" alt="" width="32" height="32" loading="lazy" decoding="async">
      <span class="obj-num">#${ob.num(o)}</span>
      <span class="obj-name">${ob.nombre(o)}</span>
      <span class="obj-desc" title="${attr(d)}">${d}</span>
      <span class="obj-buy">${hasPrice(compra) ? `<i class="shop-coin" aria-hidden="true"></i>${compra}` : '<span class="obj-na">No se vende</span>'}</span>
      <span class="obj-sell">${hasPrice(venta) ? venta : '<span class="obj-na">Sin venta</span>'}</span>
    </div>`;
}

function renderObjects(objetos) {
  const listMode = objectView === 'list';
  const tools = `
    <div class="view-toggle" role="group" aria-label="Vista de objetos">
      <button type="button" data-view="list" class="${listMode ? 'active' : ''}" aria-pressed="${listMode}">Lista</button>
      <button type="button" data-view="cards" class="${listMode ? '' : 'active'}" aria-pressed="${!listMode}">Tarjetas</button>
    </div>`;
  resultsDiv.innerHTML = pageHead('Objetos', objetos.length, objetosData.length, 'objetos', tools);

  if (objetos.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'shop-empty';
    empty.textContent = 'No se encontraron objetos con esa búsqueda.';
    resultsDiv.appendChild(empty);
    return;
  }
  if (listMode) {
    resultsDiv.insertAdjacentHTML('beforeend',
      '<div class="obj-list-head" aria-hidden="true"><span></span><span>N.º</span><span>Objeto</span><span>Descripción</span><span>Compra</span><span>Venta</span></div>');
  }

  const itemHtml = listMode ? objectRowHtml : objectCardHtml;
  const gridClass = listMode ? 'obj-list' : 'object-category-grid';
  const holder = document.createElement('div');
  holder.className = 'object-results';
  resultsDiv.appendChild(holder);

  // Con búsqueda activa se muestra una sola lista, sin categorías
  if (searchInput.value.trim()) {
    mountGroups(holder, [{ gridClass, items: objetos }], itemHtml);
    return;
  }

  const ordered = [...objetos].sort((a, b) => (parseInt(ob.num(a)) || 0) - (parseInt(ob.num(b)) || 0));
  const groups = CATEGORIAS_OBJETOS.map(category => ({
    category,
    items: ordered.filter(o => {
      const number = parseInt(ob.num(o));
      return number >= category.inicio && number <= category.fin;
    })
  })).filter(group => group.items.length).map(({ category, items }) => ({
    gridClass,
    items,
    headHtml: `
      <button type="button" class="object-category-header" aria-expanded="true" data-toggle>
        <span class="object-category-marker" style="background:${category.color};"></span>
        <span class="object-category-name">${category.nombre}</span>
        <span class="object-category-range">#${category.inicio}–#${category.fin}</span>
        <span class="object-category-count">${items.length} objetos</span>
        <span class="object-category-chevron" aria-hidden="true">▾</span>
      </button>`
  }));
  mountGroups(holder, groups, itemHtml);
}

// ---------- Base de datos de habilidades (módulos) ----------
// Inicial sin acentos para agrupar (Á → A)
function abilityInitial(name) {
  const c = String(name || '?').trim().charAt(0).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

// Código de módulo estable según la posición en la base de datos (HAB-012)
function abilityCode(h) {
  return 'HAB-' + String((habilidadIndex.get(h) ?? habilidadesData.indexOf(h)) + 1).padStart(3, '0');
}

// Cuántos Pokémon tienen cada habilidad (normal, secundaria u oculta)
function getAbilityHolderCounts() {
  if (abilityCountsCache) return abilityCountsCache;
  const counts = {};
  pokemonData.forEach(p => {
    new Set([pk.h1(p), pk.h2(p), pk.hoculta(p)].filter(Boolean).map(x => x.toLowerCase()))
      .forEach(name => { counts[name] = (counts[name] || 0) + 1; });
  });
  abilityCountsCache = counts;
  return counts;
}

function abilityCardHtml(h, counts, maxCount) {
  const name = hab.nombre(h);
  const n = counts[String(name).toLowerCase()] || 0;
  return `
    <div class="codex-card" role="button" tabindex="0" data-item="h:${habilidadIndex.get(h)}">
      <div class="codex-card-body">
        <div class="codex-card-top">
          <div class="codex-medal" aria-hidden="true"><span>${abilityInitial(name)}</span></div>
          <div class="codex-card-id">
            <h3>${name}</h3>
            <span class="codex-code">${abilityCode(h)}</span>
          </div>
        </div>
        <p class="codex-desc">${hab.desc(h) || '-'}</p>
        <div class="codex-foot">
          <div class="codex-foot-row"><span>Pokémon</span><strong>${String(n).padStart(2, '0')}</strong></div>
          <div class="codex-meter" aria-hidden="true"><i style="width:${Math.round(n / maxCount * 100)}%"></i></div>
        </div>
      </div>
    </div>`;
}

function renderHabilidades(habilidades) {
  resultsDiv.innerHTML = '';

  const counts = getAbilityHolderCounts();
  const maxCount = Math.max(1, ...Object.values(counts));
  const sorted = [...habilidades].sort((a, b) => hab.nombre(a).localeCompare(hab.nombre(b), 'es'));
  const letters = [...new Set(sorted.map(h => abilityInitial(hab.nombre(h))))];
  if (abilityLetter && !letters.includes(abilityLetter)) abilityLetter = '';
  const visible = abilityLetter ? sorted.filter(h => abilityInitial(hab.nombre(h)) === abilityLetter) : sorted;

  const section = document.createElement('section');
  section.className = 'codex';
  section.setAttribute('aria-label', 'Habilidades');
  section.innerHTML = `
    ${pageHead('Habilidades', habilidades.length, habilidadesData.length, 'habilidades')}
    <nav class="codex-index" aria-label="Filtrar por inicial">
      <button type="button" class="codex-letter is-all ${!abilityLetter ? 'active' : ''}" data-letter="">Todas</button>
      ${letters.map(l => `<button type="button" class="codex-letter ${abilityLetter === l ? 'active' : ''}" data-letter="${l}">${l}</button>`).join('')}
    </nav>
  `;
  section.querySelectorAll('.codex-letter').forEach(btn => {
    btn.addEventListener('click', () => {
      abilityLetter = btn.dataset.letter;
      renderHabilidades(habilidades);
    });
  });
  resultsDiv.appendChild(section);

  if (visible.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'catalog-empty';
    empty.textContent = 'No se encontraron habilidades.';
    section.appendChild(empty);
    return;
  }

  // Agrupar por inicial
  const byLetter = {};
  visible.forEach(h => { (byLetter[abilityInitial(hab.nombre(h))] ||= []).push(h); });
  const groups = Object.keys(byLetter).sort().map(letter => ({
    gridClass: 'codex-grid',
    items: byLetter[letter],
    headHtml: `
      <div class="codex-group-head">
        <span class="codex-group-letter" aria-hidden="true">${letter}</span>
        <span class="codex-group-count">${String(byLetter[letter].length).padStart(2, '0')} registro${byLetter[letter].length === 1 ? '' : 's'}</span>
      </div>`
  }));
  const body = document.createElement('div');
  body.className = 'codex-results';
  section.appendChild(body);
  mountGroups(body, groups, h => abilityCardHtml(h, counts, maxCount));
}

function showHabilidadDetail(h) {
  // Pokémon que poseen esta habilidad (normal, secundaria u oculta)
  const nombreH = hab.nombre(h).toLowerCase();
  const poseedores = pokemonData.filter(p =>
    (pk.h1(p) && pk.h1(p).toLowerCase() === nombreH) ||
    (pk.h2(p) && pk.h2(p).toLowerCase() === nombreH) ||
    (pk.hoculta(p) && pk.hoculta(p).toLowerCase() === nombreH)
  );

  const getPokemonRole = (p) => {
    if (pk.hoculta(p) && pk.hoculta(p).toLowerCase() === nombreH) return 'oculta';
    if (pk.h2(p) && pk.h2(p).toLowerCase() === nombreH) return 'secundaria';
    return 'normal';
  };

  const roleLabel = {
    normal:     { txt: 'Normal',     color: '#3dff8a' },
    secundaria: { txt: 'Secundaria', color: '#4f9dff' },
    oculta:     { txt: 'Oculta',     color: '#ff4fa3' }
  };
  const roleOrder = { normal: 0, secundaria: 1, oculta: 2 };
  const withRole = poseedores.map(p => ({ p, role: getPokemonRole(p) }))
    .sort((a, b) => roleOrder[a.role] - roleOrder[b.role]);
  const roleCount = r => withRole.filter(x => x.role === r).length;
  const total = poseedores.length;

  const holdersHtml = withRole.length === 0
    ? '<p class="codex-empty">Ningún Pokémon registrado con esta habilidad.</p>'
    : `<div class="codex-holders">
        ${withRole.map(({ p, role }) => `
          <div class="codex-holder" style="--rc:${roleLabel[role].color}" tabindex="0" role="button"
            onclick="closeModal(); setTimeout(()=>{ const found = pokemonData.find(x=>x.Mayus==='${p.Mayus}'); if(found) showPokemonDetail(found); }, 200);"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}">
            <div class="codex-holder-sprite"><img src="${pk.sprite(p)}" alt="" loading="lazy" decoding="async"></div>
            <span class="codex-holder-name">${pk.nombre(p)}</span>
            <span class="codex-chip">${roleLabel[role].txt}</span>
          </div>`).join('')}
      </div>`;

  const html = `
    <div class="codex-sheet">
      <header class="sheet-head">
        <p class="sheet-kicker">Habilidad ${abilityCode(h)}</p>
        <h2>${hab.nombre(h)}</h2>
      </header>

      <div class="codex-body">
        <section class="codex-desc-panel">
          <h3 class="codex-panel-title">Descripción</h3>
          <p>${hab.desc(h) || 'Sin descripción.'}</p>
        </section>

        <div class="codex-roles">
          ${['normal', 'secundaria', 'oculta'].map(r => `
            <div class="codex-role" style="--rc:${roleLabel[r].color}">
              <div class="codex-role-row"><span>${roleLabel[r].txt}</span><strong>${String(roleCount(r)).padStart(2, '0')}</strong></div>
              <div class="codex-meter" aria-hidden="true"><i style="width:${total ? Math.round(roleCount(r) / total * 100) : 0}%"></i></div>
            </div>`).join('')}
        </div>

        <div class="codex-sign">
          <span>Pokémon con esta habilidad</span>
          <b>${String(total).padStart(2, '0')}</b>
        </div>
        ${holdersHtml}
      </div>
    </div>
  `;

  modalBody.innerHTML = html;
  openModal();
}

function goToTab(tabName) {
  clearTimeout(searchTimer);
  currentTab = tabName;
  setNavVisibility(tabName);
  searchInput.value = '';
  renderCurrentTab();
  window.scrollTo(0, 0);
}

function renderHome() {
  const pad = n => String(n).padStart(3, '0');
  const RAYQUAZA = 'https://raw.githubusercontent.com/nellyama7w7/QuetzalSprites/main/PokemonSprites/RAYQUAZA.png';
  const PIKACHU = 'https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/PokemonSprites/PIKACHU.png';
  const POKEBALL = 'https://raw.githubusercontent.com/FenixAcademyTeam/QuetzalSprites/main/Objetos/POKE_BALL.png';

  const portals = [
    { tab: 'pokemon', cls: 'is-poke', title: 'Pokémon', unit: 'registros', n: pokemonData.length,
      text: 'Tipos, estadísticas, habilidades, objetos y áreas de encuentro.',
      art: `<img src="${PIKACHU}" alt="" width="96" height="96">` },
    { tab: 'objetos', cls: 'is-item', title: 'Objetos', unit: 'objetos', n: objetosData.length,
      text: 'Descripciones, precios y los Pokémon que pueden portarlos.',
      art: `<img src="${POKEBALL}" alt="" width="64" height="64">` },
    { tab: 'habilidades', cls: 'is-abil', title: 'Habilidades', unit: 'habilidades', n: habilidadesData.length,
      text: 'Sus efectos y qué Pokémon tiene cada una.',
      art: '<span class="portal-glyph" aria-hidden="true">✦</span>' }
  ];

  resultsDiv.innerHTML = `
    <section class="home" aria-labelledby="homeTitle">
      <div class="home-hero">
        <img class="home-hero-sprite" src="${RAYQUAZA}" alt="" width="120" height="120">
        <div>
          <h1 id="homeTitle">Pokémon Quetzal Database</h1>
          <p class="home-lead">Todo lo que la comunidad ha documentado de Pokémon Quetzal. Cada entrada se actualiza a medida que avanza la investigación.</p>
        </div>
      </div>

      <div class="portals">
        ${portals.map(p => `
        <button type="button" class="portal ${p.cls}" onclick="goToTab('${p.tab}')" aria-label="Explorar ${p.title}">
          <div class="portal-art">${p.art}</div>
          <h3>${p.title}</h3>
          <p>${p.text}</p>
          <div class="portal-count"><strong>${pad(p.n)}</strong> ${p.unit}</div>
        </button>`).join('')}
      </div>

      <aside class="coverage-note"><span class="coverage-icon" aria-hidden="true">i</span><div><strong>Cobertura en progreso.</strong> Algunos campos aún pueden no estar documentados; preferimos mostrar solo información confirmada en el juego.</div></aside>
    </section>
  `;
}

function renderCreditsAndChangelog() {
  resultsDiv.innerHTML = `
    <div class="page-head">
      <div>
        <h2>Créditos</h2>
        <p class="page-count">Equipo del proyecto e historial de cambios</p>
      </div>
    </div>
    <div class="credits-grid">
      <section class="panel">
        <h3 class="panel-title">Créditos del proyecto</h3>
        <dl class="credit-list">
          ${infoExtra.creditos.map(c => `
            <div>
              <dt>${c.rol}</dt>
              <dd>${c.link !== '#' ? `<a href="${c.link}" target="_blank" rel="noopener">${c.nombre}</a>` : c.nombre}</dd>
            </div>`).join('')}
        </dl>
      </section>
      <section class="panel">
        <h3 class="panel-title">Historial de cambios</h3>
        <ol class="changelog">
          ${infoExtra.changelog.map(ch => `
            <li>
              <div class="log-head"><strong>${ch.version}</strong><span>${ch.fecha}</span></div>
              <ul>${ch.cambios.map(cambio => `<li>${cambio}</li>`).join('')}</ul>
            </li>`).join('')}
        </ol>
      </section>
    </div>
  `;
}

function showPokemonDetail(p) {
  const stats = [
    {name: "PS",            value: pk.ps(p),  color: "#ff5959"},
    {name: "Ataque",        value: pk.atq(p), color: "#f5ac78"},
    {name: "Defensa",       value: pk.def(p), color: "#fae078"},
    {name: "At. Especial",  value: pk.aes(p), color: "#9db7f5"},
    {name: "Def. Especial", value: pk.des(p), color: "#a7db8d"},
    {name: "Velocidad",     value: pk.vel(p), color: "#fa92b2"}
  ];
  const total = getPokemonStatTotal(p);
  const jsArg = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const statsHtml = stats.map(stat => {
    const value = parseInt(stat.value) || 0;
    const percent = Math.min(100, (value / 255) * 100);
    return `
      <div class="dex-stat">
        <span class="dex-stat-name">${stat.name}</span>
        <div class="dex-bar"><i style="width:${percent}%;--sc:${stat.color};"></i></div>
        <strong>${value}</strong>
      </div>`;
  }).join('') + `
      <div class="dex-stat is-total">
        <span class="dex-stat-name">Total</span>
        <div class="dex-bar"><i style="width:${Math.min(100, total / 720 * 100)}%;--sc:#ffd24a;"></i></div>
        <strong>${total}</strong>
      </div>`;

  const obj1name = pk.obj1(p);
  const obj2name = pk.obj2(p);
  const obj1data = obj1name ? objetosData.find(o => ob.nombre(o) && ob.nombre(o).toLowerCase() === obj1name.toLowerCase()) : null;
  const obj2data = obj2name ? objetosData.find(o => ob.nombre(o) && ob.nombre(o).toLowerCase() === obj2name.toLowerCase()) : null;

  const renderItemLink = (nombre, objData) => {
    if (!nombre) return '';
    const sprite = objData ? `<img src="${ob.sprite(objData)}" alt="" class="dex-item-sprite">` : '';
    return `<button type="button" class="dex-link" onclick="openObjeto('${jsArg(nombre)}')">${sprite}${nombre}</button>`;
  };
  const abilityLink = (nombre, extra = '', cls = '') =>
    `<button type="button" class="dex-link ${cls}" onclick="openHabilidad('${jsArg(nombre)}')">${nombre}${extra}</button>`;

  const tipo1 = pk.tipo1(p), tipo2 = pk.tipo2(p);
  const typeTag = (tipo, img) => tipo
    ? `<span class="dex-type" style="--tc:${typeColors[tipo] || '#5f8aa0'}">${img ? `<img src="${img}" width="16" height="16" alt="">` : ''}${tipo}</span>`
    : '';
  const num = String(pk.num(p) ?? '').padStart(3, '0');
  const accent = typeColors[tipo1] || '#36e6ff';

  const habilidades = [
    pk.h1(p) ? abilityLink(pk.h1(p)) : '',
    pk.h2(p) ? abilityLink(pk.h2(p)) : '',
    pk.hoculta(p) ? abilityLink(pk.hoculta(p), ' <small>(Oculta)</small>', 'is-hidden') : ''
  ].filter(Boolean).join('');

  const family = getFormFamily(p);
  const formsHtml = family.length > 1 ? `
        <section class="dex-panel dex-forms">
          <h3 class="dex-panel-title">Formas</h3>
          <div class="dex-form-list">
            ${family.map(f => `
              <button type="button" class="dex-form${f === p ? ' is-current' : ''}" ${f === p ? 'aria-current="true"' : ''} onclick="openPokemon('${jsArg(f.Mayus)}')">
                <img src="${pk.sprite(f)}" alt="" loading="lazy" decoding="async">${pk.nombre(f)}
              </button>`).join('')}
          </div>
        </section>` : '';

  const html = `
    <div class="dex-sheet" style="--dex-accent:${accent};">
      <header class="sheet-head">
        <p class="sheet-kicker"><span class="dex-lights" aria-hidden="true"><i class="dex-lens"></i><i class="led r"></i><i class="led y"></i><i class="led g"></i></span>Pokédex No. ${num}</p>
        <h2>${pk.nombre(p)}</h2>
      </header>

      <div class="dex-screen">
        ${formsHtml}
        <div class="dex-grid">

          <!-- Escáner -->
          <div class="dex-scanner">
            <div class="dex-stage">
              <span class="dex-ring r1" aria-hidden="true"></span>
              <span class="dex-ring r2" aria-hidden="true"></span>
              <img src="${pk.sprite(p)}" alt="${pk.nombre(p)}" class="dex-sprite">
            </div>
            <div class="dex-id">
              ${pk.cat(p) ? `<p class="dex-cat">${pk.cat(p)}</p>` : ''}
              <div class="dex-types">${typeTag(tipo1, pk.tipo1img(p))}${typeTag(tipo2, pk.tipo2img(p))}</div>
            </div>
            <div class="dex-readouts">
              <div><span>Altura</span><strong>${pk.alt(p) || '-'}</strong></div>
              <div><span>Peso</span><strong>${pk.peso(p) || '-'}</strong></div>
            </div>
          </div>

          <!-- Datos -->
          <div class="dex-data">
            ${pk.desc(p) ? `
            <section class="dex-panel dex-entry">
              <h3 class="dex-panel-title">Entrada</h3>
              <p>${pk.desc(p)}</p>
            </section>` : ''}

            <section class="dex-panel">
              <h3 class="dex-panel-title">Estadísticas base</h3>
              <div class="dex-stats">${statsHtml}</div>
            </section>

            <section class="dex-panel">
              <h3 class="dex-panel-title">Datos</h3>
              <div class="dex-cells">
                <div><span>Captura</span><strong>${pk.cap(p) || '-'}</strong></div>
                <div><span>Crecimiento</span><strong>${pk.crec(p) || '-'}</strong></div>
                <div><span>Grupo huevo</span><strong>${pk.eclo1(p) || '-'}${pk.eclo2(p) ? ` / ${pk.eclo2(p)}` : ''}</strong></div>
                <div class="wide"><span>Habilidades</span><div class="dex-links">${habilidades || '<strong>-</strong>'}</div></div>
                ${obj1name ? `<div class="wide"><span>Objetos</span><div class="dex-links">${renderItemLink(obj1name, obj1data)}${obj2name ? `<em class="dex-sep">/</em>${renderItemLink(obj2name, obj2data)}` : ''}</div></div>` : ''}
              </div>
            </section>
          </div>
        </div>

        ${pk.area(p) ? `
        <section class="dex-panel dex-area">
          <h3 class="dex-panel-title">Área de encuentro</h3>
          <div class="dex-area-grid">
            <img src="${pk.area(p)}" alt="Área de encuentro" onerror="this.style.display='none'">
            ${pk.area2(p) ? `<img src="${pk.area2(p)}" alt="Área de encuentro 2" onerror="this.style.display='none'">` : ''}
          </div>
        </section>` : ''}
      </div>
    </div>
  `;

  modalBody.innerHTML = html;
  openModal();
}


function showObjectDetail(o) {
  // Pokémon que portan este objeto (campo 1 o campo 2)
  const nombreO = ob.nombre(o).toLowerCase();
  const portadores = pokemonData.filter(p =>
    (pk.obj1(p) && pk.obj1(p).toLowerCase() === nombreO) ||
    (pk.obj2(p) && pk.obj2(p).toLowerCase() === nombreO)
  );

  const getSlotLabel = (p) =>
    (pk.obj2(p) && pk.obj2(p).toLowerCase() === nombreO)
      ? { txt: 'Raro', cls: 'is-rare' }
      : { txt: 'Común', cls: 'is-common' };

  const hasPrice = v => v !== undefined && v !== null && /\d/.test(String(v));
  const compra = ob.compra(o), venta = ob.venta(o);

  const holdersHtml = portadores.length === 0
    ? '<p class="sheet-empty">Ningún Pokémon registrado portando este objeto.</p>'
    : `<div class="sheet-holders">
        ${portadores.map(p => {
          const sl = getSlotLabel(p);
          return `
            <div class="holder" tabindex="0" role="button"
              onclick="closeModal(); setTimeout(()=>{ const found = pokemonData.find(x=>x.Mayus==='${p.Mayus}'); if(found) showPokemonDetail(found); }, 200);"
              onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}">
              <div class="holder-display"><img src="${pk.sprite(p)}" alt="" loading="lazy" decoding="async"></div>
              <div class="holder-label">
                <span class="holder-name">${pk.nombre(p)}</span>
                <span class="holder-chip ${sl.cls}">${sl.txt}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;

  const html = `
    <div class="shop-sheet">
      <header class="sheet-head">
        <p class="sheet-kicker">Objeto No. ${ob.num(o)}</p>
        <h2>${ob.nombre(o)}</h2>
      </header>

      <div class="sheet-body">
        <div class="sheet-grid">

          <!-- Vitrina con el objeto + precios -->
          <div class="sheet-shelf">
            <div class="sheet-display"><img src="${ob.sprite(o)}" alt="${ob.nombre(o)}"></div>
            <div class="sheet-prices">
              <h3>Precios</h3>
              <p><i class="shop-coin" aria-hidden="true"></i><span class="sheet-price-label">Compra</span>
                 <strong>${hasPrice(compra) ? compra : 'No se vende'}</strong></p>
              <p><i class="shop-coin is-dim" aria-hidden="true"></i><span class="sheet-price-label">Venta</span>
                 <strong>${hasPrice(venta) ? venta : 'Sin venta'}</strong></p>
            </div>
          </div>

          <!-- Descripción -->
          <div class="sheet-note">
            <h3>Descripción</h3>
            <p>${ob.desc(o) || 'Sin descripción'}</p>
          </div>

        </div>

        <!-- Pokémon portadores -->
        <div class="sheet-sign">
          <span>Pokémon que portan este objeto</span>
          <span class="sheet-sign-count">${portadores.length}</span>
        </div>
        ${holdersHtml}
      </div>
    </div>
  `;
  modalBody.innerHTML = html;
  openModal();
}
// Función global para abrir habilidad desde el modal de Pokémon
function openHabilidad(nombre) {
  const h = habilidadesData.find(x => hab.nombre(x).toLowerCase() === nombre.toLowerCase());
  if (h) showHabilidadDetail(h);
}

// Función global para abrir objeto desde el modal de Pokémon
function openObjeto(nombre) {
  const o = objetosData.find(x => ob.nombre(x) && ob.nombre(x).toLowerCase() === nombre.toLowerCase());
  if (o) showObjectDetail(o);
}

// Función global para abrir otra forma desde la ficha de un Pokémon
function openPokemon(mayus) {
  const p = pokemonData.find(x => x.Mayus === mayus);
  if (p) showPokemonDetail(p);
}
