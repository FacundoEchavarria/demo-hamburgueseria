// Pedido de Guaso: estado del boleto, ventanilla, rodillo, horario y mensaje de WhatsApp.

type Item = { nombre: string; numero: string; precio: number };
type Parada = { id: string; nombre: string; envio: number; demora: string };
type Turno = { dia: number; abre: string; cierra: string };
type Datos = {
  catalogo: Record<string, Item>;
  recorrido: Parada[];
  horario: Turno[];
  whatsapp: string;
};

const datos: Datos = JSON.parse(document.getElementById('datos-guaso')!.textContent || '{}');
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
const pesos = (n: number) => '$' + n.toLocaleString('es-AR');
const $ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) => raiz.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) =>
  Array.from(raiz.querySelectorAll<T>(s));

/* ---------------- Estado ---------------- */

const CLAVE = 'guaso-boleto';
let cantidades: Record<string, number> = {};
try {
  const guardado = JSON.parse(sessionStorage.getItem(CLAVE) || '{}');
  for (const [id, n] of Object.entries(guardado)) {
    if (datos.catalogo[id] && Number.isInteger(n) && (n as number) > 0) cantidades[id] = Math.min(n as number, 20);
  }
} catch {
  cantidades = {};
}

const serie = String(Math.floor(100000 + Math.random() * 900000));
$('#serie')!.textContent = serie;

function guardar() {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(cantidades));
  } catch {
    /* sin almacenamiento: el pedido vive mientras la página esté abierta */
  }
}

function cambiar(id: string, delta: number) {
  if (!datos.catalogo[id]) return;
  const antes = cantidades[id] || 0;
  const ahora = Math.max(0, Math.min(20, antes + delta));
  if (ahora === antes) return;
  if (ahora === 0) delete cantidades[id];
  else cantidades[id] = ahora;
  guardar();
  pintar(id, delta > 0);
}

const unidades = () => Object.values(cantidades).reduce((a, b) => a + b, 0);
const subtotal = () =>
  Object.entries(cantidades).reduce((s, [id, n]) => s + datos.catalogo[id].precio * n, 0);

/* ---------------- Entrega ---------------- */

const form = $<HTMLFormElement>('#form-boleto')!;
const datosEnvio = $('#datos-envio')!;
const selBarrio = $<HTMLSelectElement>('#barrio')!;

function entrega(): 'retiro' | 'envio' {
  return (form.elements.namedItem('entrega') as RadioNodeList).value === 'envio' ? 'envio' : 'retiro';
}
function costoEnvio() {
  if (entrega() === 'retiro') return 0;
  return datos.recorrido.find((p) => p.id === selBarrio.value)?.envio ?? 0;
}

/* ---------------- Pintar ---------------- */

const mas = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
const menos = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>`;

function pintarControl(id: string, foco: boolean) {
  const n = cantidades[id] || 0;
  for (const caja of $$(`[data-control="${id}"]`)) {
    const sumar = $<HTMLButtonElement>(':scope > .sumar', caja)!;
    const contador = $(':scope > .contador', caja)!;
    const salida = $('output', contador)!;
    const estabaOculto = contador.hidden;
    if (salida.textContent !== String(n) && foco) saltar(salida);
    salida.textContent = String(n);
    sumar.hidden = n > 0;
    contador.hidden = n === 0;
    // Mantener el foco donde estaba la persona cuando el botón cambia
    if (foco && document.activeElement === sumar && n > 0) {
      $<HTMLButtonElement>('[data-sumar]', contador)!.focus();
    } else if (!estabaOculto && n === 0 && caja.contains(document.activeElement)) {
      sumar.focus();
    }
  }
}

const lista = $('#boleto-items')!;
const vacio = $('#boleto-vacio')!;

let idsAntes = new Set<string>();
let cantAntes: Record<string, number> = {};
let totalAntes = '';
let arrancado = false;

function saltar(el: Element | null) {
  if (!el) return;
  el.classList.remove('salta');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('salta');
}

function pintarBoleto() {
  const ids = Object.keys(cantidades);
  lista.innerHTML = '';
  for (const id of ids) {
    const it = datos.catalogo[id];
    const n = cantidades[id];
    const li = document.createElement('li');
    const linea = it.numero && /\d|E/.test(it.numero) ? `Línea ${it.numero}` : 'Combinación';
    li.innerHTML = `
      <span class="item-nombre"></span>
      <span class="precio"></span>
      <div class="contador" role="group">
        <button type="button" data-restar="${id}">${menos}</button>
        <output>${n}</output>
        <button type="button" data-sumar="${id}">${mas}</button>
      </div>`;
    const nombre = li.querySelector('.item-nombre')!;
    nombre.textContent = it.nombre;
    const small = document.createElement('small');
    small.textContent = `${linea} · ${pesos(it.precio)} c/u`;
    nombre.append(small);
    li.querySelector('.precio')!.textContent = pesos(it.precio * n);
    li.querySelector('.contador')!.setAttribute('aria-label', `Cantidad de ${it.nombre}`);
    li.querySelector('[data-restar]')!.setAttribute('aria-label', `Sacar una ${it.nombre}`);
    li.querySelector('[data-sumar]')!.setAttribute('aria-label', `Sumar otra ${it.nombre}`);
    lista.append(li);
    if (arrancado && !idsAntes.has(id)) li.classList.add('imprime');
    else if (arrancado && cantAntes[id] !== n) {
      saltar(li.querySelector('output'));
      saltar(li.querySelector('.precio'));
    }
  }
  idsAntes = new Set(ids);
  cantAntes = { ...cantidades };
  lista.hidden = ids.length === 0;
  vacio.hidden = ids.length > 0;

  const sub = subtotal();
  const env = costoEnvio();
  $('#subtotal')!.textContent = pesos(sub);
  $('#envio')!.textContent = env === 0 ? (entrega() === 'retiro' ? 'Retirás vos' : 'Sin cargo') : pesos(env);
  const total = pesos(sub + (sub > 0 ? env : 0));
  $('#total')!.textContent = total;
  if (arrancado && total !== totalAntes) saltar($('#total'));
  totalAntes = total;
}

const barra = $('#barra-boleto')!;
const barraCuenta = $('#barra-cuenta')!;
let boletoVisible = false;

function pintarBarra(salta: boolean) {
  const u = unidades();
  barraCuenta.textContent = String(u);
  if (salta) {
    barraCuenta.classList.remove('salta');
    void barraCuenta.offsetWidth;
    barraCuenta.classList.add('salta');
  }
  $('#barra-total')!.textContent = pesos(subtotal());
  $('#barra-detalle')!.textContent = u === 1 ? '1 cosa en tu boleto' : `${u} cosas en tu boleto`;
  const visible = u > 0 && !boletoVisible;
  barra.dataset.visible = String(visible);
  barra.toggleAttribute('inert', !visible);
  barra.setAttribute('aria-hidden', String(!visible));
}

function pintar(id?: string, sumo = false) {
  if (id) pintarControl(id, true);
  else Object.keys(datos.catalogo).forEach((k) => pintarControl(k, false));
  pintarBoleto();
  pintarBarra(sumo);
  if (sumo) {
    form.dataset.perforado = 'false';
    void form.offsetWidth;
    form.dataset.perforado = 'true';
    $('#serie')!.textContent = String(Number(serie) + unidades()).padStart(6, '0');
  }
  if (unidades() > 0) $('#error-items')!.hidden = true;
}

// Un boletito viaja desde el botón hasta la barra del pedido
function volar(a: DOMRect) {
  if (reducido.matches || boletoVisible || barra.dataset.visible !== 'true') return;
  const b = $('.barra-cuenta', barra)!.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const chip = document.createElement('span');
  chip.className = 'boletito';
  chip.setAttribute('aria-hidden', 'true');
  document.body.append(chip);
  const x0 = a.left + a.width / 2 - 19;
  const y0 = a.top + a.height / 2 - 12;
  const x1 = b.left + b.width / 2 - 19;
  // La barra puede estar subiendo recién: apuntamos a donde termina, no a donde está
  const y1 = window.innerHeight - 12 - barra.offsetHeight / 2 - 12;
  const alto = Math.min(y0, y1) - 80;
  const anim = chip.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) rotate(-8deg) scale(0.6)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0 - 24}px) rotate(-4deg) scale(1)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${(x0 + x1) / 2}px, ${alto}px) rotate(10deg) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x1}px, ${y1}px) rotate(0deg) scale(0.5)`, opacity: 0.2 },
    ],
    { duration: 640, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' },
  );
  anim.onfinish = anim.oncancel = () => chip.remove();
}

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-sumar],[data-restar]');
  if (!b) return;
  if (b.dataset.sumar) {
    // Medimos antes de sumar: el botón se convierte en contador y deja de verse
    const desde = b.getBoundingClientRect();
    const enBoleto = !!b.closest('.boleto');
    cambiar(b.dataset.sumar, 1);
    if (!enBoleto) volar(desde);
  } else if (b.dataset.restar) cambiar(b.dataset.restar, -1);
});

// La barra se esconde cuando el boleto ya está a la vista
new IntersectionObserver(
  ([e]) => {
    boletoVisible = e.isIntersecting;
    pintarBarra(false);
  },
  { threshold: 0.15 },
).observe(form);

/* ---------------- Ventanilla ---------------- */

const chapas = $$('.chapa');
const fotos = $$<HTMLImageElement>('.ventanilla-marco img');
const nombreVentanilla = $('#ventanilla-nombre')!;
let fotosCargadas = false;

function cargarFotos() {
  if (fotosCargadas) return;
  fotosCargadas = true;
  for (const img of fotos) {
    if (img.dataset.srcset) {
      img.srcset = img.dataset.srcset;
      img.src = img.dataset.src!;
      delete img.dataset.srcset;
    }
  }
}

setTimeout(() => $('#ventanilla-marco')?.classList.remove('llegando'), 1400);

function verLinea(id: string) {
  cargarFotos();
  $('#ventanilla-marco')?.classList.remove('llegando');
  for (const c of chapas) {
    const activa = c.dataset.linea === id;
    c.dataset.activa = String(activa);
    c.querySelector('.chapa-elegir')!.setAttribute('aria-pressed', String(activa));
  }
  const actual = fotos.find((f) => f.dataset.activa === 'true');
  if (actual && actual.dataset.foto === id) return;
  for (const img of fotos) {
    const activa = img.dataset.foto === id;
    if (img === actual) {
      img.dataset.saliendo = 'true';
      const limpiar = () => {
        if (img.dataset.activa !== 'true') img.dataset.saliendo = 'false';
      };
      setTimeout(limpiar, reducido.matches ? 260 : 600);
    } else if (!activa) {
      img.dataset.saliendo = 'false';
    }
    img.dataset.activa = String(activa);
    img.alt = activa ? img.dataset.alt || '' : '';
  }
  const it = datos.catalogo[id];
  if (it) nombreVentanilla.textContent = `Línea ${it.numero} · ${it.nombre}`;
}

for (const c of chapas) {
  const id = c.dataset.linea!;
  c.querySelector('.chapa-elegir')!.addEventListener('click', () => verLinea(id));
  c.addEventListener('pointerenter', (e) => {
    if ((e as PointerEvent).pointerType === 'mouse') verLinea(id);
  });
}
const precargar = () => cargarFotos();
if ('requestIdleCallback' in window) requestIdleCallback(precargar, { timeout: 4000 });
else setTimeout(precargar, 2500);

/* ---------------- Rodillo ---------------- */

const tela = $('#rodillo')!;
const pasos = tela.children.length;
if (!reducido.matches && pasos > 1) {
  // Una sola pasada, de punta a punta, en menos de cinco segundos: el cartel se acomoda y queda quieto.
  let i = 0;
  const avanzar = () => {
    i += 1;
    tela.classList.add('rodando');
    tela.style.setProperty('--paso-rodillo', String(i));
    setTimeout(() => tela.classList.remove('rodando'), 380);
    if (i < pasos - 1) setTimeout(avanzar, 720);
  };
  setTimeout(avanzar, 700);
} else {
  tela.style.setProperty('--paso-rodillo', String(pasos - 1));
}

/* ---------------- Horario ---------------- */

const aMin = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
const hhmm = (min: number) => {
  const h = Math.floor(min / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
};

function ahoraEnTucuman() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Tucuman',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const v = (t: string) => partes.find((p) => p.type === t)?.value || '';
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday'));
  return { dia, min: Number(v('hour')) * 60 + Number(v('minute')) };
}

type Estado = { abierto: boolean; texto: string };
function estadoServicio(): Estado {
  const { dia, min } = ahoraEnTucuman();
  const hoy = datos.horario.find((t) => t.dia === dia);
  const ayer = datos.horario.find((t) => t.dia === (dia + 6) % 7);
  // Turno de ayer que sigue pasada la medianoche
  if (ayer && aMin(ayer.cierra) > 1440 && min < aMin(ayer.cierra) - 1440) {
    return { abierto: true, texto: `En servicio hasta las ${hhmm(aMin(ayer.cierra))}` };
  }
  if (hoy && min >= aMin(hoy.abre) && min < aMin(hoy.cierra)) {
    return { abierto: true, texto: `En servicio hasta las ${hhmm(aMin(hoy.cierra))}` };
  }
  if (hoy && min < aMin(hoy.abre)) {
    return { abierto: false, texto: `Fuera de servicio · abre hoy a las ${hoy.abre}` };
  }
  for (let k = 1; k <= 7; k++) {
    const t = datos.horario.find((h) => h.dia === (dia + k) % 7);
    if (t) {
      const cuando = k === 1 ? 'mañana' : ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'][t.dia];
      return { abierto: false, texto: `Fuera de servicio · abre ${cuando} a las ${t.abre}` };
    }
  }
  return { abierto: false, texto: 'Fuera de servicio' };
}

function pintarHorario() {
  const e = estadoServicio();
  const pastilla = $('#estado')!;
  pastilla.textContent = e.texto;
  pastilla.dataset.abierto = String(e.abierto);
  const aviso = $('#boleto-aviso')!;
  if (e.abierto) {
    aviso.textContent = 'Se abre WhatsApp con el pedido escrito. Lo mandás vos.';
    aviso.dataset.tono = '';
  } else {
    aviso.textContent = `${e.texto}. Podés mandarlo igual y lo preparamos apenas arranquemos.`;
    aviso.dataset.tono = 'cerrado';
  }
  // Pasada la medianoche, mientras siga el turno de ayer, el día marcado es el de ayer
  const { dia, min } = ahoraEnTucuman();
  const ayer = datos.horario.find((t) => t.dia === (dia + 6) % 7);
  const sigueAyer = ayer && aMin(ayer.cierra) > 1440 && min < aMin(ayer.cierra) - 1440;
  const diaServicio = sigueAyer ? (dia + 6) % 7 : dia;
  for (const tr of $$('.tablero tbody tr')) tr.dataset.hoy = String(Number(tr.dataset.dia) === diaServicio);
}
pintarHorario();
setInterval(pintarHorario, 60_000);

/* ---------------- Recorrido ---------------- */

const mapa = $('#mapa-linea')!;
if (reducido.matches || !('IntersectionObserver' in window)) {
  mapa.classList.add('recorrida');
} else {
  const obs = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        mapa.classList.add('recorrida');
        obs.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  obs.observe(mapa);
}

for (const [sel, umbral] of [['#ramal', 0.35], ['#tablero', 0.5]] as const) {
  const el = $(sel)!;
  if (!('IntersectionObserver' in window)) {
    el.classList.add('a-vista');
    $('#ramal-foto')?.classList.add('a-vista');
    continue;
  }
  const obs = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      el.classList.add('a-vista');
      if (sel === '#ramal') $('#ramal-foto')!.classList.add('a-vista');
      obs.disconnect();
    },
    { threshold: umbral },
  );
  obs.observe(el);
}

/* ---------------- Formulario ---------------- */

form.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === 'entrega') datosEnvio.hidden = entrega() !== 'envio';
  pintarBoleto();
});

function marcar(campo: HTMLInputElement, error: HTMLElement, mal: boolean) {
  campo.setAttribute('aria-invalid', String(mal));
  error.hidden = !mal;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = $<HTMLInputElement>('#nombre')!;
  const direccion = $<HTMLInputElement>('#direccion')!;
  const faltaNombre = nombre.value.trim() === '';
  const faltaDireccion = entrega() === 'envio' && direccion.value.trim() === '';
  const sinItems = unidades() === 0;
  marcar(nombre, $('#error-nombre')!, faltaNombre);
  marcar(direccion, $('#error-direccion')!, faltaDireccion);
  $('#error-items')!.hidden = !sinItems;
  if (sinItems) return;
  if (faltaDireccion) return direccion.focus();
  if (faltaNombre) return nombre.focus();

  const renglones = Object.entries(cantidades).map(([id, n]) => {
    const it = datos.catalogo[id];
    return `• ${n} × ${it.nombre} (${pesos(it.precio * n)})`;
  });
  const sub = subtotal();
  const env = costoEnvio();
  const barrio = datos.recorrido.find((p) => p.id === selBarrio.value);
  const nota = ($<HTMLTextAreaElement>('#nota')!.value || '').trim();
  const pago = $<HTMLSelectElement>('#pago')!.value;
  const texto = [
    `¡Hola Guaso! Soy ${nombre.value.trim()}. Quiero pedir:`,
    ...renglones,
    '',
    entrega() === 'envio'
      ? `Envío a ${direccion.value.trim()}, ${barrio?.nombre} (${pesos(env)})`
      : 'Paso a retirar por el local',
    `Total: ${pesos(sub + env)} · Pago: ${pago}`,
    nota ? `Aclaraciones: ${nota}` : '',
    `Boleto N.º ${$('#serie')!.textContent}`,
  ]
    .filter((l, i, a) => l !== '' || a[i - 1] !== '')
    .join('\n');
  window.open(`https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});

for (const id of ['nombre', 'direccion']) {
  $<HTMLInputElement>('#' + id)!.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.getAttribute('aria-invalid') === 'true' && c.value.trim()) marcar(c, $('#error-' + id)!, false);
  });
}

/* ---------------- Arranque ---------------- */

datosEnvio.hidden = entrega() !== 'envio';
pintar();
arrancado = true;
