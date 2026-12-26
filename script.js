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
    { version: "v2.4", fecha: "25 de Diciembre, 2026", cambios: ["La ficha de Pokémon admite la estructura nueva del JSON: áreas de encuentro por región, con una pestaña por cada región que tenga mapa.", "Nueva línea evolutiva en la ficha (campos Base, Evo1 y Evo2), con enlace a cada etapa.", "Los campos AREA y AREA2 del formato anterior se siguen leyendo."] },
    { version: "v2.3", fecha: "25 de Diciembre, 2026", cambios: ["Nuevo diseño digital y moderno, con nuevas tipografías y colores.", "Las tarjetas de Pokémon se tiñen según sus tipos, con formas propias y sin la barra ni el total de estadísticas.", "Objetos, habilidades y portada estrenan formas exclusivas.", "Nueva ficha de Pokémon: portada con sus colores y estadísticas base en un hexágono.", "Nueva ficha de objetos tipo vitrina, con precios como boletos y portadores en ranuras.", "Animaciones al consultar las formas Mega y Gigamax, con opción de repetirlas o saltarlas.", "Fondo con auroras de color según la sección y una trama de puntos difuminada."] },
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

searchInput.addEventListener('input', () => {
  const term = searchInput.value.toLowerCase().trim();
  filterCurrentTab(term);
});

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
  if (currentTab === 'home') renderHome();
  else if (currentTab === 'pokemon') renderPokemonCatalog();
  else if (currentTab === 'objetos') renderObjects(objetosData);
  else if (currentTab === 'habilidades') renderHabilidades(habilidadesData);
  else renderCreditsAndChangelog();
}

function filterCurrentTab(term) {
  if (!term) return renderCurrentTab();
  
  if (currentTab === 'pokemon') {
    renderPokemonCatalog();
  } else if (currentTab === 'objetos') {
    const filtered = objetosData.filter(o => Object.values(o).join(' ').toLowerCase().includes(term));
    renderObjects(filtered);
  } else if (currentTab === 'habilidades') {
    const filtered = habilidadesData.filter(h => (hab.nombre(h) + ' ' + hab.desc(h)).toLowerCase().includes(term));
    renderHabilidades(filtered);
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

function makePokemonCard(p) {
  const card = document.createElement('div');
  card.className = 'card pokemon-card';
  card.style.setProperty('--t1', typeColors[pk.tipo1(p)] || '#5f8aa0');
  card.style.setProperty('--t2', typeColors[pk.tipo2(p)] || typeColors[pk.tipo1(p)] || '#5f8aa0');
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  const type1 = pk.tipo1(p), type2 = pk.tipo2(p);
  const color1 = typeColors[type1] || '#5f8aa0';
  const color2 = typeColors[type2] || color1;
  const total = getPokemonStatTotal(p);
  const nForms = (formChildren.get(p) || []).length;
  const num = String(pk.num(p) ?? '').padStart(3, '0');
  card.innerHTML = `
    <span class="card-number">No. ${num}</span>
    ${nForms ? `<span class="card-forms">+${nForms} ${nForms === 1 ? 'forma' : 'formas'}</span>` : ''}
    <div class="card-stage">
      <img src="${pk.sprite(p)}" alt="${pk.nombre(p)}">
    </div>
    <h3>${pk.nombre(p)}</h3>
    <div class="types">
      ${type1 ? `<span class="type-pill" style="--tc:${color1}">${type1}</span>` : ''}
      ${type2 ? `<span class="type-pill" style="--tc:${color2}">${type2}</span>` : ''}
    </div>
  `;
  card.addEventListener('click', () => showPokemonDetail(p));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPokemonDetail(p); }
  });
  return card;
}

function getPokemonStatTotal(p) {
  return [pk.ps(p), pk.atq(p), pk.def(p), pk.aes(p), pk.des(p), pk.vel(p)]
    .reduce((sum, value) => sum + (parseInt(value) || 0), 0);
}

function renderPokemonCatalog() {
  const query = searchInput.value.toLowerCase().trim();
  const mainList = pokemonData.filter(p => !formParent.has(p));
  const formsTotal = pokemonData.length - mainList.length;
  const availableTypes = [...new Set(pokemonData.flatMap(p => [pk.tipo1(p), pk.tipo2(p)]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'es'));
  let pokemons = pokemonData.filter(p => {
    // Las formas se ven en la ficha de su forma base; solo aparecen aquí al buscar
    if (formParent.has(p) && !query) return false;
    const matchesSearch = !query || Object.values(p).join(' ').toLowerCase().includes(query);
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
  const sinAgrupar = showFlat || pokemons.length < 20;
  if (sinAgrupar) {
    const grid = document.createElement('div');
    grid.className = 'results-grid';
    pokemons.forEach(p => grid.appendChild(makePokemonCard(p)));
    container.appendChild(grid);
    return;
  }

  const groupedGrid = document.createElement('div');
  groupedGrid.className = 'results-grid';
  container.appendChild(groupedGrid);

  // Agrupar por región
  const grupos = {};
  pokemons.forEach(p => {
    const r = getRegion(pk.num(p));
    if (!grupos[r.nombre]) grupos[r.nombre] = { region: r, items: [] };
    grupos[r.nombre].items.push(p);
  });

  Object.values(grupos).forEach(({ region, items }) => {
    // Header de región
    const header = document.createElement('div');
    header.className = 'region-header';
    header.style.gridColumn = '1/-1';
    header.dataset.region = region.nombre;
    header.dataset.open = 'true';
    header.setAttribute('role', 'button');
    header.tabIndex = 0;
    header.innerHTML = `
      <span class="region-stripe" style="--rc:${region.color};"></span>
      <span class="region-name">${region.nombre}</span>
      <span class="region-line" aria-hidden="true"></span>
      <span class="region-count">${items.length} reg.</span>
      <span class="region-chevron" aria-hidden="true">▾</span>
    `;
    header.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); header.click(); }
    });
    header.addEventListener('click', () => {
      const isOpen = header.dataset.open === 'true';
      header.dataset.open = isOpen ? 'false' : 'true';
      header.querySelector('.region-chevron').textContent = isOpen ? '▸' : '▾';
      const grid = header.nextElementSibling;
      grid.style.display = isOpen ? 'none' : 'grid';
    });
    groupedGrid.appendChild(header);

    // Sub-grid de tarjetas
    const subgrid = document.createElement('div');
    subgrid.className = 'region-grid';
    subgrid.style.gridColumn = '1/-1';
    items.forEach(p => subgrid.appendChild(makePokemonCard(p)));
    groupedGrid.appendChild(subgrid);
  });
}

function pageHead(title, shown, total, unit) {
  const count = shown === total
    ? `<strong>${total}</strong> ${unit}`
    : `<strong>${shown}</strong> de ${total} ${unit}`;
  return `<div class="page-head"><div><h2>${title}</h2><p class="page-count" aria-live="polite">${count}</p></div></div>`;
}

function renderObjects(objetos) {
  resultsDiv.innerHTML = pageHead('Objetos', objetos.length, objetosData.length, 'objetos');

  if (objetos.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'shop-empty';
    empty.textContent = 'No se encontraron objetos con esa búsqueda.';
    resultsDiv.appendChild(empty);
    return;
  }

  // Un precio válido contiene al menos un dígito (evita mostrar "—" o "-" como precio)
  const hasPrice = v => v !== undefined && v !== null && /\d/.test(String(v));

  const appendObjectCard = (o, container) => {
    const card = document.createElement('div');
    card.className = 'shop-item';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    const compra = ob.compra(o), venta = ob.venta(o);
    const desc = ob.desc(o) ? ob.desc(o).substring(0, 72) + '…' : '';
    card.innerHTML = `
      <div class="shop-display">
        <span class="shop-item-num">#${ob.num(o)}</span>
        <img src="${ob.sprite(o)}" alt="">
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
    `;
    card.addEventListener('click', () => showObjectDetail(o));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showObjectDetail(o); }
    });
    container.appendChild(card);
  };

  const hasSearch = searchInput.value.trim();
  if (hasSearch) {
    const shelf = document.createElement('div');
    shelf.className = 'object-category-grid';
    shelf.style.gridColumn = '1/-1';
    objetos.forEach(o => appendObjectCard(o, shelf));
    resultsDiv.appendChild(shelf);
    return;
  }

  const orderedObjects = [...objetos].sort((a, b) => (parseInt(ob.num(a)) || 0) - (parseInt(ob.num(b)) || 0));
  const groups = CATEGORIAS_OBJETOS.map(category => ({
    category,
    items: orderedObjects.filter(o => {
      const number = parseInt(ob.num(o));
      return number >= category.inicio && number <= category.fin;
    })
  })).filter(group => group.items.length);

  groups.forEach(({ category, items }) => {
    const header = document.createElement('button');
    header.type = 'button';
    header.className = 'object-category-header';
    header.dataset.open = 'true';
    header.style.gridColumn = '1/-1';
    header.innerHTML = `
      <span class="object-category-marker" style="background:${category.color};"></span>
      <span class="object-category-name">${category.nombre}</span>
      <span class="object-category-range">#${category.inicio}–#${category.fin}</span>
      <span class="object-category-count">${items.length} objetos</span>
      <span class="object-category-chevron" aria-hidden="true">▾</span>
    `;
    const grid = document.createElement('div');
    grid.className = 'object-category-grid';
    grid.style.gridColumn = '1/-1';
    items.forEach(o => appendObjectCard(o, grid));
    header.addEventListener('click', () => {
      const isOpen = header.dataset.open === 'true';
      header.dataset.open = isOpen ? 'false' : 'true';
      header.setAttribute('aria-expanded', String(!isOpen));
      header.querySelector('.object-category-chevron').textContent = isOpen ? '▸' : '▾';
      // Igual que regiones de Pokémon: style.display (hidden se anula por display:grid del CSS)
      grid.style.display = isOpen ? 'none' : 'grid';
      grid.hidden = isOpen;
    });
    header.setAttribute('aria-expanded', 'true');
    resultsDiv.append(header, grid);
  });
}

// ---------- Base de datos de habilidades (módulos) ----------
// Inicial sin acentos para agrupar (Á → A)
function abilityInitial(name) {
  const c = String(name || '?').trim().charAt(0).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

// Código de módulo estable según la posición en la base de datos (HAB-012)
function abilityCode(h) {
  return 'HAB-' + String(habilidadesData.indexOf(h) + 1).padStart(3, '0');
}

// Cuántos Pokémon tienen cada habilidad (normal, secundaria u oculta)
function getAbilityHolderCounts() {
  const counts = {};
  pokemonData.forEach(p => {
    new Set([pk.h1(p), pk.h2(p), pk.hoculta(p)].filter(Boolean).map(x => x.toLowerCase()))
      .forEach(name => { counts[name] = (counts[name] || 0) + 1; });
  });
  return counts;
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

  if (visible.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'catalog-empty';
    empty.textContent = 'No se encontraron habilidades.';
    section.appendChild(empty);
    resultsDiv.appendChild(section);
    return;
  }

  // Agrupar por inicial
  const groups = {};
  visible.forEach(h => { (groups[abilityInitial(hab.nombre(h))] ||= []).push(h); });

  Object.keys(groups).sort().forEach(letter => {
    const items = groups[letter];
    const head = document.createElement('div');
    head.className = 'codex-group-head';
    head.innerHTML = `
      <span class="codex-group-letter" aria-hidden="true">${letter}</span>
      <span class="codex-group-line" aria-hidden="true"></span>
      <span class="codex-group-count">${String(items.length).padStart(2, '0')} registro${items.length === 1 ? '' : 's'}</span>
    `;
    const grid = document.createElement('div');
    grid.className = 'codex-grid';

    items.forEach(h => {
      const name = hab.nombre(h);
      const n = counts[String(name).toLowerCase()] || 0;
      const card = document.createElement('div');
      card.className = 'codex-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.innerHTML = `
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
      `;
      card.addEventListener('click', () => showHabilidadDetail(h));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showHabilidadDetail(h); }
      });
      grid.appendChild(card);
    });
    section.append(head, grid);
  });

  resultsDiv.appendChild(section);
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
            <div class="codex-holder-sprite"><img src="${pk.sprite(p)}" alt=""></div>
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

// ---------- Áreas por región y líneas evolutivas (estructura nueva de Pokemon.json) ----------
// Cada región con mapa es una clave del Pokémon cuyo valor es la imagen (o una lista de imágenes):
//   "Hoenn": "https://.../Areas/0001.png"
// Las regiones de REGIONES se reconocen siempre. Una región nueva se detecta sola si su valor apunta
// a una imagen dentro de /Areas/. AREA y AREA2 (formato anterior) se siguen leyendo.
const AREA_CAMPOS_ANTIGUOS = new Set(['AREA', 'AREA2']);

function getAreaRegions(p) {
  const toList = v => (Array.isArray(v) ? v : [v]).filter(u => typeof u === 'string' && u.trim());
  const conocidas = REGIONES.filter(r => r.inicio > 0);
  const regiones = [];
  conocidas.forEach(r => {
    const images = toList(p[r.nombre]);
    if (images.length) regiones.push({ label: r.nombre, color: r.color, images });
  });
  const reservadas = new Set(conocidas.map(r => r.nombre));
  Object.keys(p).forEach(key => {
    if (reservadas.has(key) || AREA_CAMPOS_ANTIGUOS.has(key)) return;
    const images = toList(p[key]).filter(u => /\/Areas\//i.test(u));
    if (images.length) regiones.push({ label: key, color: '#8a94a6', images });
  });
  const antiguas = toList(pk.area(p)).concat(toList(pk.area2(p)));
  return { regiones, antiguas };
}

function areaPanelHtml(p) {
  const { regiones, antiguas } = getAreaRegions(p);
  const tabs = regiones.slice();
  if (antiguas.length) {
    tabs.unshift({ label: regiones.length ? 'General' : '', color: '#8a94a6', images: antiguas });
  }
  if (!tabs.length) return '';

  const panes = tabs.map((t, i) => `
      <div class="dex-area-pane"${i ? ' hidden' : ''}>
        <div class="dex-area-grid">
          ${t.images.map((u, n) => `<img src="${u}" alt="Mapa del área de encuentro${t.label ? ` en ${t.label}` : ''}${t.images.length > 1 ? ` (${n + 1})` : ''}" loading="lazy" decoding="async" onerror="this.style.display='none'">`).join('')}
        </div>
      </div>`).join('');

  let controles = '';
  if (tabs.length > 1) {
    controles = `<div class="dex-area-tabs" role="tablist" aria-label="Región">
        ${tabs.map((t, i) => `<button type="button" role="tab" class="dex-area-tab${i ? '' : ' is-active'}" aria-selected="${i === 0}" style="--rc:${t.color}" onclick="selectArea(this, ${i})">${t.label}</button>`).join('')}
      </div>`;
  } else if (tabs[0].label) {
    controles = `<span class="dex-area-region" style="--rc:${tabs[0].color}">${tabs[0].label}</span>`;
  }

  return `
        <section class="dex-panel dex-area">
          <div class="dex-area-head">
            <h3 class="dex-panel-title">Áreas de encuentro</h3>
            ${controles}
          </div>${panes}
        </section>`;
}

function selectArea(btn, index) {
  const panel = btn.closest('.dex-area');
  panel.querySelectorAll('.dex-area-tab').forEach((b, i) => {
    b.classList.toggle('is-active', i === index);
    b.setAttribute('aria-selected', String(i === index));
  });
  panel.querySelectorAll('.dex-area-pane').forEach((pane, i) => { pane.hidden = i !== index; });
}

// "Ivysaur al nivel 16" -> { entry: <Ivysaur>, name: 'Ivysaur', cond: 'al nivel 16' }
// Se busca la entrada cuyo nombre abre el texto (la más larga gana: "Mr. Mime Galar" antes que "Mr. Mime").
function parseEvoStage(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  let entry = null;
  pokemonData.forEach(q => {
    const n = String(pk.nombre(q) || '').toLowerCase();
    if (!n || !low.startsWith(n)) return;
    if (low.length > n.length && low[n.length] !== ' ') return;
    if (!entry || n.length > String(pk.nombre(entry)).length) entry = q;
  });
  if (!entry) return { entry: null, name: raw, cond: '' };
  const name = pk.nombre(entry);
  return { entry, name, cond: raw.slice(name.length).trim() };
}

// Base -> Evo1 -> Evo2. Una etapa con varias opciones (Eevee) se separa con ";" o "|".
function getEvolutionLine(p) {
  const etapa = t => String(t || '').split(/\s*[;|\n]\s*/).map(parseEvoStage).filter(Boolean);
  const etapas = [etapa(p.Base), etapa(p.Evo1), etapa(p.Evo2)].filter(e => e.length);
  return etapas.length > 1 ? etapas : [];
}

function evolutionPanelHtml(p, jsArg) {
  const etapas = getEvolutionLine(p);
  if (!etapas.length) return '';
  // Si la condición menciona un objeto (piedra, etc.), se muestra su imagen
  const icono = cond => {
    const texto = cond.toLowerCase();
    const obj = objetosData
      .filter(o => o.Name && o.IMG && texto.includes(o.Name.toLowerCase()))
      .sort((x, y) => y.Name.length - x.Name.length)[0];
    return obj ? `<img src="${obj.IMG}" alt="" loading="lazy">` : '';
  };
  const flecha = cond => {
    const texto = cond.replace(/^(al|con)\s+/i, '');
    return `<span class="evo-arrow">${texto ? `<span class="evo-cond">${icono(cond)}${texto.charAt(0).toUpperCase() + texto.slice(1)}</span>` : ''}<i aria-hidden="true"></i></span>`;
  };
  const nodo = s => {
    const actual = s.entry === p;
    const img = s.entry ? `<img src="${pk.mini(s.entry) || pk.sprite(s.entry)}" alt="" loading="lazy" decoding="async">` : '?';
    const boton = s.entry
      ? `<button type="button" class="evo-node${actual ? ' is-current' : ''}" aria-label="${s.name}"${actual ? ' aria-current="true"' : ''} onclick="openPokemon('${jsArg(s.entry.Mayus)}')">${img}</button>`
      : `<span class="evo-node">${img}</span>`;
    return `<div class="evo-mon">${boton}<span class="evo-name">${s.name}</span></div>`;
  };
  return `
        <section class="dex-panel dex-evo">
          <h3 class="dex-panel-title">Línea evolutiva</h3>
          <ol class="evo-line">
            ${etapas.map((etapa, i) => `
            <li class="evo-stage">
              <div class="evo-options">
                ${etapa.map(s => `<div class="evo-option">${i ? flecha(s.cond) : ''}${nodo(s)}</div>`).join('')}
              </div>
            </li>`).join('')}
          </ol>
        </section>`;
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
                <img src="${pk.sprite(f)}" alt="">${pk.nombre(f)}
              </button>`).join('')}
          </div>
        </section>` : '';

  // Hexágono de estadísticas (orden horario desde arriba)
  const orden = [0, 1, 2, 5, 4, 3];
  const punto = (k, r) => {
    const ang = Math.PI / 3 * k - Math.PI / 2;
    return [160 + r * Math.cos(ang), 140 + r * Math.sin(ang)];
  };
  const poligono = radio => orden.map((s, k) => punto(k, radio(s)).join(',')).join(' ');
  const valor = s => parseInt(stats[s].value) || 0;
  const radar = `
    <svg class="dex-radar" viewBox="0 0 320 280" role="img" aria-label="${stats.map(s => `${s.name} ${s.value}`).join(', ')}">
      ${[30, 60, 90].map(r => `<polygon class="ring" points="${poligono(() => r)}"/>`).join('')}
      <polygon class="shape" points="${poligono(s => Math.max(6, Math.min(1, valor(s) / 180) * 90))}"/>
      ${orden.map((s, k) => {
        const [x, y] = punto(k, 116);
        return `<text x="${x}" y="${y}">${stats[s].name}<tspan x="${x}" dy="17">${valor(s)}</tspan></text>`;
      }).join('')}
    </svg>`;

  const html = `
    <div class="dex-sheet" style="--dex-accent:${accent};--t2:${typeColors[tipo2] || accent};">
      <header class="dex-hero">
        <span class="dex-bignum" aria-hidden="true">${num}</span>
        <div class="dex-hero-info">
          <p>No. ${num}${pk.cat(p) ? ` · ${pk.cat(p)}` : ''}</p>
          <h2 id="modalTitle">${pk.nombre(p)}</h2>
          <div class="dex-types">${typeTag(tipo1, pk.tipo1img(p))}${typeTag(tipo2, pk.tipo2img(p))}</div>
          <dl><div><dt>Altura</dt><dd>${pk.alt(p) || '-'}</dd></div><div><dt>Peso</dt><dd>${pk.peso(p) || '-'}</dd></div></dl>
        </div>
        <img src="${pk.sprite(p)}" alt="${pk.nombre(p)}" class="dex-hero-sprite">
      </header>

      <div class="dex-screen">
        ${formsHtml}
        ${pk.desc(p) ? `<p class="dex-quote">${pk.desc(p)}</p>` : ''}
        <div class="dex-duo">
          <section class="dex-stats-box">
            <h3 class="dex-panel-title">Estadísticas base</h3>
            ${radar}
            <p class="dex-total"><strong>${total}</strong> total</p>
          </section>
          <section class="dex-facts">
            <h3 class="dex-panel-title">Habilidades</h3>
            <div class="dex-links">${habilidades || '-'}</div>
            ${obj1name ? `<h3 class="dex-panel-title">Objetos</h3><div class="dex-links">${renderItemLink(obj1name, obj1data)}${obj2name ? renderItemLink(obj2name, obj2data) : ''}</div>` : ''}
            <h3 class="dex-panel-title">Crianza y captura</h3>
            <dl>
              <div><dt>Captura</dt><dd>${pk.cap(p) || '-'}</dd></div>
              <div><dt>Crecimiento</dt><dd>${pk.crec(p) || '-'}</dd></div>
              <div><dt>Grupo huevo</dt><dd>${pk.eclo1(p) || '-'}${pk.eclo2(p) ? ` / ${pk.eclo2(p)}` : ''}</dd></div>
            </dl>
          </section>
        </div>
        ${evolutionPanelHtml(p, jsArg)}
        ${areaPanelHtml(p)}
      </div>
    </div>
  `;

  modalBody.innerHTML = html;
  openModal();
  setupTransform(p);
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
              <div class="holder-display"><img src="${pk.sprite(p)}" alt=""></div>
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

// Animaciones de Megaevolución y Gigamax
function setupTransform(p) {
  const tipoDe = f => /\bmega\b/i.test(pk.nombre(f)) ? 'mega' : /gigamax/i.test(pk.nombre(f)) ? 'giga' : '';
  const tipo = tipoDe(p);
  const base = tipo && getFormFamily(p).find(f => !tipoDe(f));
  if (!base || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = modalBody.querySelector('.dex-hero');
  const sprite = hero.querySelector('.dex-hero-sprite');
  const fx = document.createElement('div');
  fx.className = 'fx-layer';
  fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML = '<i class="fx-orb"></i><i class="fx-flash"></i><i class="fx-cloud"></i>';
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'fx-replay';
  boton.textContent = 'Ver transformación';
  hero.append(fx, boton);

  let timers = [];
  const terminar = () => {
    timers.forEach(clearTimeout);
    hero.classList.remove('fx-mega', 'fx-giga', 'fx-done');
    sprite.src = pk.sprite(p);
  };
  const reproducir = () => {
    terminar();
    modalBody.closest('.modal-content').scrollTop = 0;
    sprite.src = pk.sprite(base);
    void hero.offsetWidth; // reinicia las animaciones
    hero.classList.add('fx-' + tipo);
    const total = tipo === 'mega' ? 1700 : 2400;
    timers = [
      setTimeout(() => { sprite.src = pk.sprite(p); hero.classList.add('fx-done'); }, total * 0.6),
      setTimeout(terminar, total)
    ];
  };
  boton.addEventListener('click', e => { e.stopPropagation(); reproducir(); });
  hero.addEventListener('click', terminar); // clic para saltar
  reproducir();
}
