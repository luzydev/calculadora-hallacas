'use strict';

/* ============================================================
   Calculadora de Hallacas · @luzydev
   ------------------------------------------------------------
   Solo hallacas, nada más. La receta base rinde 50 hallacas
   y la calculadora solo hace una regla de tres:

     lo que necesitas = cantidad de la receta
                        × (hallacas que quieres ÷ 50)

   Los niños cuentan como una parte de un adulto (la mitad,
   si no lo cambias). Al final junta todo en una sola lista
   de compras y redondea hacia arriba para que comprar sea
   fácil: paquetes de harina, botellas de vino, hojas con
   10% extra por las que se rompen.
   ============================================================ */

const CLAVE_RECETA = 'calculadora-hallacas:receta';
const CLAVE_MARCADOS = 'calculadora-hallacas:marcados';
const CLAVE_INGREDIENTES = 'calculadora-hallacas:ingredientes';
const RINDE = 50; // la receta base rinde 50 hallacas
const PARTES_NINO = ['0.5', '0.75', '1'];

const PASILLOS = [
  { id: 'carnes', nombre: 'Carnes y charcutería' },
  { id: 'verduras', nombre: 'Frutas y verduras' },
  { id: 'despensa', nombre: 'Despensa' },
  { id: 'bebidas', nombre: 'Bebidas y licores' },
  { id: 'envoltura', nombre: 'Envoltura' },
];

// Todo lo que se puede comprar.
// Unidades: g = gramos, ml = mililitros; las demás se cuentan.
const INGREDIENTES = {
  // Carnes y charcutería
  res: { nombre: 'Carne de res para guisar', pasillo: 'carnes', unidad: 'g' },
  cerdo: { nombre: 'Pernil de cerdo', pasillo: 'carnes', unidad: 'g' },
  gallina: { nombre: 'Gallina o pollo (sin hueso)', pasillo: 'carnes', unidad: 'g' },

  // Frutas y verduras
  cebolla: { nombre: 'Cebolla', pasillo: 'verduras', unidad: 'g' },
  ajoporro: { nombre: 'Ajo porro', pasillo: 'verduras', unidad: 'g' },
  cebollin: { nombre: 'Cebollín', pasillo: 'verduras', unidad: 'g' },
  ajidulce: { nombre: 'Ají dulce', pasillo: 'verduras', unidad: 'g' },
  ajo: { nombre: 'Ajo', pasillo: 'verduras', unidad: 'cabeza' },
  pimenton: { nombre: 'Pimentón rojo', pasillo: 'verduras', unidad: 'g' },

  // Despensa
  harina: { nombre: 'Harina de maíz precocida', pasillo: 'despensa', unidad: 'g', paqueteG: 1000 },
  manteca: { nombre: 'Manteca de cerdo o aceite', pasillo: 'despensa', unidad: 'ml' },
  onoto: { nombre: 'Semillas de onoto', pasillo: 'despensa', unidad: 'g' },
  aceitunas: { nombre: 'Aceitunas', pasillo: 'despensa', unidad: 'g' },
  pasas: { nombre: 'Pasas', pasillo: 'despensa', unidad: 'g' },
  alcaparras: { nombre: 'Alcaparras', pasillo: 'despensa', unidad: 'g' },
  almendras: { nombre: 'Almendras', pasillo: 'despensa', unidad: 'g' },

  // Bebidas y licores
  vino: { nombre: 'Vino dulce', pasillo: 'bebidas', unidad: 'ml', botellaMl: 750 },

  // Envoltura: cada hallaca lleva 1 hoja grande, 1 mediana y 1 faja.
  hojas: { nombre: 'Hojas de hallacas', pasillo: 'envoltura', unidad: 'kg', margen: 0.1 },
  pabilo: { nombre: 'Pabilo', pasillo: 'envoltura', unidad: 'rollo' },
};

// La receta de la familia, para 50 hallacas.
const RECETA_ORIGINAL = {
  harina: 2500, manteca: 1000, onoto: 150,
  res: 2000, cerdo: 1000, gallina: 2500,
  cebolla: 1000, ajoporro: 400, cebollin: 200, ajidulce: 250, ajo: 1, vino: 375,
  pimenton: 1000, aceitunas: 400, pasas: 400, alcaparras: 150, almendras: 75,
  hojas: 2, pabilo: 1,
};

const PLURALES = {
  cabeza: 'cabezas', rollo: 'rollos', juego: 'juegos', unidad: 'unidades',
  lata: 'latas', sobre: 'sobres', cucharadita: 'cucharaditas',
};

const numero = new Intl.NumberFormat('es-VE', { maximumFractionDigits: 2 });

/* ---------- Lógica pura (no toca la página) ---------- */

// Limita un número a un rango y lo vuelve entero.
function limitar(valor, min, max) {
  const n = Math.round(Number(valor));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

// Redondea hacia arriba sin caer en errores de decimales:
// en JavaScript, 2500 × 2.74 da 6850.000000000001 y no 6850.
function techoSeguro(valor) {
  return Math.ceil(Math.round(valor * 1e6) / 1e6);
}

// Redondea hacia arriba a un múltiplo cómodo para comprar.
function redondearHaciaArriba(valor, multiplo) {
  return techoSeguro(valor / multiplo) * multiplo;
}

function plural(n, singular, varios) {
  return `${numero.format(n)} ${n === 1 ? singular : varios}`;
}

// "a", "a y b", "a, b y c"
function unirConY(palabras) {
  if (palabras.length <= 1) return palabras.join('');
  return `${palabras.slice(0, -1).join(', ')} y ${palabras[palabras.length - 1]}`;
}

// Convierte una cantidad en un texto fácil de leer.
function formatear(cantidad, unidad) {
  if (unidad === 'g' || unidad === 'ml') {
    const multiplo = cantidad < 100 ? 5 : 50;
    const redondeado = redondearHaciaArriba(cantidad, multiplo);
    if (redondeado >= 1000) {
      return `${numero.format(redondeado / 1000)} ${unidad === 'g' ? 'kg' : 'L'}`;
    }
    return `${numero.format(redondeado)} ${unidad}`;
  }
  const entero = Math.max(1, techoSeguro(cantidad));
  return plural(entero, unidad, PLURALES[unidad] || unidad);
}

// Cuánta gente hay y cuántas hallacas hacen falta.
// Un niño cuenta como "comeNino" de un adulto (0,5 = la mitad).
function contarGente({ adultos, ninos, comeNino, porAdulto, extra }) {
  const equivalentes = adultos + ninos * comeNino;
  const hallacasExactas = equivalentes * porAdulto;
  return {
    adultos,
    ninos,
    personas: adultos + ninos,
    hallacas: techoSeguro(hallacasExactas) + extra,
    redondeado: techoSeguro(hallacasExactas) !== Math.round(hallacasExactas * 1e6) / 1e6,
  };
}

// Convierte un nombre en un id corto y único para un ingrediente nuevo:
// "Uvas pasas" → "uvas-pasas". Si ya existe, agrega -2, -3...
function crearIdIngrediente(nombre, existentes) {
  const base = nombre
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'ingrediente';
  let id = base;
  let n = 2;
  while (existentes.includes(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  return id;
}

// Receta original + ingredientes nuevos + lo que la familia cambió.
// Los cambios se guardan como { "ingrediente": cantidad } y los
// ingredientes nuevos como { "id": { nombre, pasillo, unidad, cantidad } }.
function recetaConCambios(cambios, extras = {}) {
  const base = { ...RECETA_ORIGINAL };
  Object.entries(extras).forEach(([id, extra]) => { base[id] = extra.cantidad; });
  const receta = {};
  Object.entries(base).forEach(([id, cantidad]) => {
    const valor = Number(cambios[id]);
    const valido = Object.prototype.hasOwnProperty.call(cambios, id) && Number.isFinite(valor) && valor >= 0;
    receta[id] = valido ? valor : cantidad;
  });
  return receta;
}

// Calcula la cena: cuántas hallacas y la lista de compras.
// datos = { adultos, ninos, comeNino, porAdulto, extra }
// ingredientes = el mapa de ingredientes a usar (base + los nuevos).
function calcularHallacas(datos, receta, ingredientes = INGREDIENTES) {
  const gente = contarGente(datos);
  const veces = gente.hallacas / RINDE;

  const lista = Object.keys(ingredientes)
    .map((id) => {
      const info = ingredientes[id];
      const base = receta[id];
      if (!base) return null;
      let cantidad = base * veces;
      const detalles = [];

      if (info.margen) {
        cantidad = techoSeguro(cantidad * (1 + info.margen));
      }

      if (id === 'hojas') {
        detalles.push('Cada hallaca lleva 1 grande, 1 mediana y 1 faja; incluye 10% extra por las que se rompen');
      }

      if (info.paqueteG) {
        const paquetes = techoSeguro(cantidad / info.paqueteG);
        detalles.push(`${plural(paquetes, 'paquete', 'paquetes')} de ${numero.format(info.paqueteG / 1000)} kg`);
      }

      if (info.botellaMl) {
        const botellas = techoSeguro(cantidad / info.botellaMl);
        const tamano = info.botellaMl >= 1000 ? `${numero.format(info.botellaMl / 1000)} L` : `${info.botellaMl} ml`;
        detalles.push(`${plural(botellas, 'botella', 'botellas')} de ${tamano}`);
      }

      if (info.nota) detalles.push(info.nota);

      return {
        id,
        pasillo: info.pasillo,
        nombre: info.nombre,
        texto: formatear(cantidad, info.unidad),
        detalle: detalles.join(' · '),
      };
    })
    .filter(Boolean);

  return { gente, lista };
}

// "8 adultos × 2 + 4 niños × 1 + 10 de extra"
function textoResumen(datos, gente) {
  const partes = [`${plural(datos.adultos, 'adulto', 'adultos')} × ${datos.porAdulto}`];
  if (datos.ninos) {
    partes.push(`${plural(datos.ninos, 'niño', 'niños')} × ${numero.format(datos.porAdulto * datos.comeNino)}`);
  }
  let texto = partes.join(' + ');
  if (gente.redondeado) texto += ' (redondeado hacia arriba)';
  if (datos.extra) texto += ` + ${datos.extra} de extra`;
  return texto;
}

// "8 adultos y 4 niños"
function textoInvitados(gente) {
  const partes = [plural(gente.adultos, 'adulto', 'adultos')];
  if (gente.ninos) partes.push(plural(gente.ninos, 'niño', 'niños'));
  return unirConY(partes);
}

// Arma el texto para compartir o copiar.
function textoParaCompartir(resultado, enlace) {
  const lineas = [
    `Hallacas para ${textoInvitados(resultado.gente)} 🎄`,
    '',
    `Hay que hacer ${numero.format(resultado.gente.hallacas)} hallacas.`,
    '',
    'Lista de compras:',
  ];

  PASILLOS.forEach((pasillo) => {
    const items = resultado.lista.filter((item) => item.pasillo === pasillo.id);
    if (!items.length) return;
    lineas.push('', pasillo.nombre.toUpperCase());
    items.forEach((item) => {
      const extra = item.detalle ? ` (${item.detalle})` : '';
      lineas.push(`• ${item.nombre}: ${item.texto}${extra}`);
    });
  });

  lineas.push('', `Calcula la tuya: ${enlace}`);
  return lineas.join('\n');
}

/* ---------- Página ---------- */

function iniciarPagina() {
  const campos = {
    adultos: { input: document.getElementById('adultos'), min: 1, max: 500, viejo: 'personas' },
    ninos: { input: document.getElementById('ninos'), min: 0, max: 500 },
    porAdulto: { input: document.getElementById('porAdulto'), min: 1, max: 10, viejo: 'porPersona' },
    extra: { input: document.getElementById('extra'), min: 0, max: 500 },
  };

  const ninoEl = document.getElementById('nino');
  const totalEl = document.getElementById('total');
  const resumenEl = document.getElementById('resumen');
  const listaEl = document.getElementById('lista');
  const recetaEl = document.getElementById('receta');
  const avisoEl = document.getElementById('aviso');

  let ultimoResultado = null;

  // --- Guardar y leer del navegador (con cuidado si no se puede) ---
  function leerJSON(clave, defecto) {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado ? JSON.parse(guardado) : defecto;
    } catch (error) {
      return defecto;
    }
  }

  function guardarJSON(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      // Si el navegador no deja guardar, la calculadora sigue funcionando.
    }
  }

  let cambios = leerJSON(CLAVE_RECETA, {});
  // Antes las hojas se medían en juegos; ahora son kilos. Un valor viejo
  // guardado (como 50) no puede ser kilos: se descarta y usa la base nueva.
  if (cambios.hojas && cambios.hojas > 10) delete cambios.hojas;
  let extras = leerJSON(CLAVE_INGREDIENTES, {});
  const marcados = new Set(leerJSON(CLAVE_MARCADOS, []));

  // Ingredientes base + los que agregó la familia.
  function ingredientesActivos() {
    const activos = { ...INGREDIENTES };
    Object.entries(extras).forEach(([id, extra]) => {
      activos[id] = { nombre: extra.nombre, pasillo: extra.pasillo, unidad: extra.unidad };
    });
    return activos;
  }

  // --- Valores del formulario (también se pueden leer de la URL) ---
  const parametros = new URLSearchParams(window.location.search);
  const enlaceViejo = parametros.has('personas') && !parametros.has('adultos');

  Object.entries(campos).forEach(([nombre, campo]) => {
    const clave = parametros.has(nombre) ? nombre : campo.viejo;
    if (clave && parametros.has(clave)) {
      campo.input.value = limitar(parametros.get(clave), campo.min, campo.max);
    }
  });

  if (enlaceViejo && !parametros.has('ninos')) {
    // Los enlaces de la primera versión no tenían niños.
    campos.ninos.input.value = 0;
  }

  if (PARTES_NINO.includes(parametros.get('nino'))) {
    ninoEl.value = parametros.get('nino');
  }

  function leerDatos() {
    const datos = {};
    Object.entries(campos).forEach(([nombre, campo]) => {
      datos[nombre] = limitar(campo.input.value, campo.min, campo.max);
    });
    datos.comeNino = PARTES_NINO.includes(ninoEl.value) ? Number(ninoEl.value) : 0.5;
    return datos;
  }

  function enlaceActual(datos) {
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({
      adultos: datos.adultos,
      ninos: datos.ninos,
      nino: String(datos.comeNino),
      porAdulto: datos.porAdulto,
      extra: datos.extra,
    }).toString();
    return url.toString();
  }

  // --- Pintar resultados ---
  function pintar() {
    const datos = leerDatos();
    const resultado = calcularHallacas(datos, recetaConCambios(cambios, extras), ingredientesActivos());

    totalEl.textContent = numero.format(resultado.gente.hallacas);
    resumenEl.textContent = textoResumen(datos, resultado.gente);

    listaEl.innerHTML = PASILLOS.map((pasillo) => {
      const items = resultado.lista.filter((item) => item.pasillo === pasillo.id);
      if (!items.length) return '';
      return `
        <div class="grupo">
          <h4>${pasillo.nombre}</h4>
          <ul>
            ${items.map((item) => `
              <li>
                <label class="item">
                  <input type="checkbox" data-id="${item.id}" ${marcados.has(item.id) ? 'checked' : ''}>
                  <span class="item__nombre">
                    ${item.nombre}
                    ${item.detalle ? `<span class="item__detalle">${item.detalle}</span>` : ''}
                  </span>
                  <span class="item__cantidad">${item.texto}</span>
                </label>
              </li>`).join('')}
          </ul>
        </div>`;
    }).join('');

    ultimoResultado = resultado;

    try {
      window.history.replaceState(null, '', enlaceActual(datos));
    } catch (error) {
      // Algunos navegadores no lo permiten al abrir el archivo local.
    }
  }

  listaEl.addEventListener('change', (evento) => {
    const id = evento.target.dataset.id;
    if (!id) return;
    if (evento.target.checked) marcados.add(id);
    else marcados.delete(id);
    guardarJSON(CLAVE_MARCADOS, Array.from(marcados));
  });

  document.getElementById('limpiar').addEventListener('click', () => {
    marcados.clear();
    guardarJSON(CLAVE_MARCADOS, []);
    pintar();
    mostrarAviso('Lista desmarcada');
  });

  // --- Receta editable ---
  function pintarReceta() {
    const receta = recetaConCambios(cambios, extras);
    const ingredientes = ingredientesActivos();
    recetaEl.innerHTML = `
      <div class="grupo">
        <h4>Hallacas <span class="grupo__base">· para ${RINDE} hallacas</span></h4>
        ${Object.entries(receta).map(([id, cantidad]) => `
          <div class="receta__fila">
            <label for="receta-${id}">${ingredientes[id].nombre}</label>
            <input id="receta-${id}" data-clave="${id}" type="number" min="0" step="any" value="${cantidad}">
            <span class="receta__unidad">${ingredientes[id].unidad}</span>
            ${extras[id] ? `<button class="receta__quitar" type="button" data-quitar="${id}" aria-label="Quitar ${ingredientes[id].nombre} de la receta">✕</button>` : ''}
          </div>`).join('')}
      </div>`;
  }

  // Quitar un ingrediente que agregó la familia.
  recetaEl.addEventListener('click', (evento) => {
    const id = evento.target.dataset.quitar;
    if (!id || !extras[id]) return;
    const nombre = extras[id].nombre;
    delete extras[id];
    delete cambios[id];
    guardarJSON(CLAVE_INGREDIENTES, extras);
    guardarJSON(CLAVE_RECETA, cambios);
    pintarReceta();
    pintar();
    mostrarAviso(`Se quitó ${nombre} de la receta`);
  });

  recetaEl.addEventListener('input', (evento) => {
    const clave = evento.target.dataset.clave;
    if (!clave) return;
    const valor = Number(evento.target.value);
    if (evento.target.value === '' || !Number.isFinite(valor) || valor < 0) return;
    cambios = { ...cambios, [clave]: valor };
    guardarJSON(CLAVE_RECETA, cambios);
    pintar();
  });

  document.getElementById('restaurar').addEventListener('click', () => {
    cambios = {};
    guardarJSON(CLAVE_RECETA, cambios);
    pintarReceta();
    pintar();
    mostrarAviso('Receta original restaurada');
  });

  // --- Agregar un ingrediente nuevo a la receta ---
  const avisoAgregarEl = document.getElementById('aviso-agregar');
  let temporizadorAgregar;
  function mostrarAvisoAgregar(texto) {
    avisoAgregarEl.textContent = texto;
    clearTimeout(temporizadorAgregar);
    temporizadorAgregar = setTimeout(() => { avisoAgregarEl.textContent = ''; }, 2500);
  }

  document.getElementById('agregar').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nombreEl = document.getElementById('nuevo-nombre');
    const cantidadEl = document.getElementById('nuevo-cantidad');
    const unidadEl = document.getElementById('nuevo-unidad');
    const pasilloEl = document.getElementById('nuevo-pasillo');

    const nombre = nombreEl.value.trim();
    const cantidad = Number(cantidadEl.value);
    if (!nombre) {
      mostrarAvisoAgregar('Escribe el nombre del ingrediente');
      nombreEl.focus();
      return;
    }
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      mostrarAvisoAgregar('Escribe la cantidad para 50 hallacas');
      cantidadEl.focus();
      return;
    }

    const id = crearIdIngrediente(nombre, Object.keys(ingredientesActivos()));
    extras = {
      ...extras,
      [id]: { nombre, cantidad, unidad: unidadEl.value, pasillo: pasilloEl.value },
    };
    guardarJSON(CLAVE_INGREDIENTES, extras);
    nombreEl.value = '';
    cantidadEl.value = '';
    pintarReceta();
    pintar();
    mostrarAvisoAgregar(`¡${nombre} agregado a la receta!`);
  });

  // --- Formulario ---
  Object.values(campos).forEach((campo) => {
    campo.input.addEventListener('input', pintar);
    campo.input.addEventListener('change', () => {
      campo.input.value = limitar(campo.input.value, campo.min, campo.max);
      pintar();
    });
  });

  ninoEl.addEventListener('change', pintar);

  document.querySelectorAll('.stepper__btn').forEach((boton) => {
    boton.addEventListener('click', () => {
      const campo = campos[boton.dataset.target];
      const paso = Number(boton.dataset.step);
      campo.input.value = limitar(Number(campo.input.value) + paso, campo.min, campo.max);
      pintar();
    });
  });

  // --- Compartir, copiar e imprimir ---
  let temporizador;
  function mostrarAviso(texto) {
    avisoEl.textContent = texto;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { avisoEl.textContent = ''; }, 2500);
  }

  function textoActual() {
    return textoParaCompartir(ultimoResultado, window.location.href);
  }

  document.getElementById('compartir').addEventListener('click', () => {
    const url = `https://wa.me/?text=${encodeURIComponent(textoActual())}`;
    window.open(url, '_blank', 'noopener');
  });

  document.getElementById('copiar').addEventListener('click', async () => {
    const texto = textoActual();
    try {
      await navigator.clipboard.writeText(texto);
      mostrarAviso('¡Lista copiada!');
    } catch (error) {
      const area = document.createElement('textarea');
      area.value = texto;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      mostrarAviso('¡Lista copiada!');
    }
  });

  document.getElementById('imprimir').addEventListener('click', () => {
    window.print();
  });

  pintarReceta();
  pintar();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', iniciarPagina);
}

// PWA: registra el service worker para instalar la app y usarla sin internet.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

// Permite probar la lógica con Node.js sin abrir la página.
if (typeof module !== 'undefined') {
  module.exports = {
    calcularHallacas, contarGente, recetaConCambios, formatear, limitar,
    crearIdIngrediente, textoParaCompartir, textoResumen,
    RECETA_ORIGINAL, INGREDIENTES, PASILLOS,
  };
}
