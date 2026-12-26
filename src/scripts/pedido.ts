// Pedido de Guaso: estado del boleto, ventanilla, rodillo, horario y mensaje de WhatsApp.

import { mas, menos } from '../components/iconos';
import { hora, pesos, type Parada, type Turno } from '../data/guaso';

type Item = { nombre: string; numero: string; precio: number };
type Datos = {
  catalogo: Record<string, Item>;
  recorrido: Parada[];
  horario: Turno[];
  whatsapp: string;
};

const datos: Datos = JSON.parse(document.getElementById('datos-guaso')!.textContent || '{}');
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
const $ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) => raiz.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) =>
  Array.from(raiz.querySelectorAll<T>(s));

/* ---------------- Estado ----------------
   El pedido y los datos de entrega viven en sessionStorage: sobreviven a una recarga o a
   volver de WhatsApp, y se borran al cerrar la pestaña. */

const CLAVE = 'guaso-pedido';
const TOPE = 20;
const CAMPOS = ['entrega', 'barrio', 'direccion', 'nombre', 'pago', 'nota'] as const;
type Guardado = { cantidades: Record<string, number>; serie: string; campos: Partial<Record<(typeof CAMPOS)[number], string>> };

const nuevaSerie = () => String(Math.floor(100000 + Math.random() * 900000));

let cantidades: Record<string, number> = {};
let serie = nuevaSerie();
let camposGuardados: Guardado['campos'] = {};
try {
  const g: Partial<Guardado> = JSON.parse(sessionStorage.getItem(CLAVE) || '{}');
  for (const [id, n] of Object.entries(g.cantidades ?? {})) {
    if (Object.hasOwn(datos.catalogo, id) && Number.isInteger(n) && n > 0) cantidades[id] = Math.min(n, TOPE);
  }
  if (/^\d{6}$/.test(g.serie ?? '')) serie = g.serie!;
  camposGuardados = g.campos ?? {};
} catch {
  /* sin almacenamiento o con datos rotos: arrancamos de cero */
}

function guardar() {
  const campos: Guardado['campos'] = {};
  const fd = new FormData(form);
  for (const c of CAMPOS) campos[c] = String(fd.get(c) ?? '');
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ cantidades, serie, campos } satisfies Guardado));
  } catch {
    /* sin almacenamiento: el pedido vive mientras la página esté abierta */
  }
}

// Una sola voz para lectores de pantalla: cantidad y total en un mensaje
const avisoPedido = $('#aviso-pedido')!;
const anunciar = (texto: string) => {
  avisoPedido.textContent = texto;
};

function cambiar(id: string, delta: number) {
  const it = datos.catalogo[id];
  if (!it) return;
  const antes = cantidades[id] || 0;
  const ahora = Math.max(0, Math.min(TOPE, antes + delta));
  if (ahora === antes) {
    if (delta > 0) anunciar(`Hasta ${TOPE} por pedido. Si necesitás más, escribilo en las aclaraciones.`);
    return;
  }
  if (ahora === 0) delete cantidades[id];
  else cantidades[id] = ahora;
  mandado.hidden = true;
  guardar();
  pintar(id, delta > 0);
  anunciar(`${it.nombre}: ${ahora === 0 ? 'fuera del pedido' : ahora}. Total ${pesos(total())}.`);
}

const unidades = () => Object.values(cantidades).reduce((a, b) => a + b, 0);
const subtotal = () =>
  Object.entries(cantidades).reduce((s, [id, n]) => s + datos.catalogo[id].precio * n, 0);
const total = () => subtotal() + (unidades() > 0 ? costoEnvio() : 0);

/* ---------------- Entrega ---------------- */

const form = $<HTMLFormElement>('#form-boleto')!;
const datosEnvio = $('#datos-envio')!;
const selBarrio = $<HTMLSelectElement>('#barrio')!;
const mandado = $('#mandado')!;

function entrega(): 'retiro' | 'envio' {
  return (form.elements.namedItem('entrega') as RadioNodeList).value === 'envio' ? 'envio' : 'retiro';
}
const destino = () =>
  datos.recorrido.find((p) => (entrega() === 'retiro' ? p.envio === 0 : p.id === selBarrio.value)) ?? datos.recorrido[0];
const costoEnvio = () => destino().envio;

/* ---------------- Pintar ---------------- */

function saltar(el: Element | null) {
  if (!el) return;
  el.classList.remove('salta');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('salta');
}

// aria-disabled y no disabled: el botón conserva el foco y puede explicar el tope
const marcarTope = (raiz: ParentNode, n: number) => {
  for (const b of $$('.contador [data-sumar]', raiz)) b.setAttribute('aria-disabled', String(n >= TOPE));
};

function pintarControl(id: string, foco: boolean) {
  const n = cantidades[id] || 0;
  for (const caja of $$(`[data-control="${id}"]`)) {
    const sumar = $<HTMLButtonElement>(':scope > .sumar', caja)!;
    const contador = $(':scope > .contador', caja)!;
    const salida = $('.cantidad', contador)!;
    const conFoco = document.activeElement;
    if (salida.textContent !== String(n) && foco) saltar(salida);
    salida.textContent = String(n);
    marcarTope(caja, n);
    sumar.hidden = n > 0;
    contador.hidden = n === 0;
    // Mantener el foco donde estaba la persona cuando el botón cambia
    if (conFoco === sumar && n > 0) $<HTMLButtonElement>('[data-sumar]', contador)!.focus();
    else if (n === 0 && contador.contains(conFoco)) sumar.focus();
  }
}

const lista = $('#boleto-items')!;
const vacio = $('#boleto-vacio')!;
let totalAntes = '';
let arrancado = false;

function crearRenglon(id: string) {
  const it = datos.catalogo[id];
  const li = document.createElement('li');
  li.dataset.renglon = id;
  li.innerHTML = `
    <span class="item-nombre"><small></small></span>
    <span class="precio"></span>
    <div class="contador" role="group">
      <button type="button" data-restar="${id}">${menos}</button>
      <span class="cantidad"></span>
      <button type="button" data-sumar="${id}">${mas}</button>
    </div>`;
  $('.item-nombre', li)!.prepend(it.nombre);
  $('small', li)!.textContent = `${it.numero ? `Línea ${it.numero}` : 'Combinación'} · ${pesos(it.precio)} c/u`;
  $('.contador', li)!.setAttribute('aria-label', `Cantidad de ${it.nombre}`);
  $('[data-restar]', li)!.setAttribute('aria-label', `Sacar una unidad de ${it.nombre}`);
  $('[data-sumar]', li)!.setAttribute('aria-label', `Sumar otra unidad de ${it.nombre}`);
  return li;
}

// Actualiza renglón por renglón: el que ya está no se vuelve a crear, así no se pierde el foco
function pintarBoleto() {
  const ids = Object.keys(cantidades);
  let focoPerdido = false;
  for (const li of $$('[data-renglon]', lista)) {
    if (cantidades[li.dataset.renglon!]) continue;
    focoPerdido ||= li.contains(document.activeElement);
    li.remove();
  }
  for (const id of ids) {
    const n = cantidades[id];
    let li = $(`[data-renglon="${id}"]`, lista);
    const nuevo = !li;
    if (!li) {
      li = crearRenglon(id);
      lista.append(li);
      if (arrancado) li.classList.add('imprime');
    }
    const cant = $('.cantidad', li)!;
    const precio = $('.precio', li)!;
    if (arrancado && !nuevo && cant.textContent !== String(n)) {
      saltar(cant);
      saltar(precio);
    }
    cant.textContent = String(n);
    precio.textContent = pesos(datos.catalogo[id].precio * n);
    marcarTope(li, n);
  }
  const hay = ids.length > 0;
  lista.hidden = !hay;
  vacio.hidden = hay;
  $('#boleto-mas')!.hidden = !hay;
  if (focoPerdido) $<HTMLElement>(hay ? '[data-restar]' : 'a', hay ? lista : vacio)?.focus();

  $('#subtotal')!.textContent = pesos(subtotal());
  $('#envio')!.textContent = entrega() === 'retiro' ? 'Retirás vos' : pesos(costoEnvio());
  $('#demora')!.textContent = destino().demora;
  const t = pesos(total());
  $('#total')!.textContent = t;
  if (arrancado && t !== totalAntes) saltar($('#total'));
  totalAntes = t;
}

const barra = $('#barra-boleto')!;
const barraCuenta = $('#barra-cuenta')!;
let boletoVisible = false;

function pintarBarra(salta: boolean) {
  const u = unidades();
  barraCuenta.textContent = String(u);
  if (salta) saltar(barraCuenta);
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
    if (!enBoleto) {
      volar(desde);
      if (b.closest('.chapa')) verLinea(b.dataset.sumar);
    }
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
  for (const el of $$<HTMLSourceElement | HTMLImageElement>('.ventanilla-marco [data-srcset]')) {
    el.srcset = el.dataset.srcset!;
    if (el instanceof HTMLImageElement) el.src = el.dataset.src!;
    delete el.dataset.srcset;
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
// Las demás fotos se piden cuando la página ya cargó; con ahorro de datos, recién al usarlas
const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
if (!ahorro) {
  if ('requestIdleCallback' in window) requestIdleCallback(cargarFotos, { timeout: 4000 });
  else setTimeout(cargarFotos, 2500);
}

// En celular la ventanilla viaja pegada arriba: muestra la chapa que pasa por el medio de la pantalla
const angosto = window.matchMedia('(max-width: 60rem)');
if ('IntersectionObserver' in window) {
  const paso = new IntersectionObserver(
    (es) => {
      if (!angosto.matches || window.scrollY === 0) return;
      const e = es.find((x) => x.isIntersecting);
      if (e) verLinea((e.target as HTMLElement).dataset.linea!);
    },
    { rootMargin: '-55% 0px -44% 0px' },
  );
  for (const c of chapas) paso.observe(c);
}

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

type Estado = { abierto: boolean; texto: string; abre?: string };
const cerrado = (abre: string): Estado => ({ abierto: false, texto: `Fuera de servicio · abre ${abre}`, abre });
function estadoServicio(): Estado {
  const { dia, min } = ahoraEnTucuman();
  const hoy = datos.horario.find((t) => t.dia === dia);
  const ayer = datos.horario.find((t) => t.dia === (dia + 6) % 7);
  // Turno de ayer que sigue pasada la medianoche
  if (ayer && aMin(ayer.cierra) > 1440 && min < aMin(ayer.cierra) - 1440) {
    return { abierto: true, texto: `En servicio hasta las ${hora(ayer.cierra)}` };
  }
  if (hoy && min >= aMin(hoy.abre) && min < aMin(hoy.cierra)) {
    return { abierto: true, texto: `En servicio hasta las ${hora(hoy.cierra)}` };
  }
  if (hoy && min < aMin(hoy.abre)) {
    return cerrado(`hoy a las ${hoy.abre}`);
  }
  for (let k = 1; k <= 7; k++) {
    const t = datos.horario.find((h) => h.dia === (dia + k) % 7);
    if (t) {
      const cuando = k === 1 ? 'mañana' : ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'][t.dia];
      return cerrado(`${cuando} a las ${t.abre}`);
    }
  }
  return { abierto: false, texto: 'Fuera de servicio' };
}

function pintarHorario() {
  const e = estadoServicio();
  const pastilla = $('#estado')!;
  if (pastilla.textContent !== e.texto) pastilla.textContent = e.texto;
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

const campo = <T extends HTMLElement = HTMLInputElement>(id: string) => $<T>('#' + id)!;

for (const [nombre, valor] of Object.entries(camposGuardados)) {
  const c = form.elements.namedItem(nombre) as RadioNodeList | HTMLInputElement | null;
  if (!c || !valor) continue;
  const antes = c.value;
  c.value = valor;
  // Un valor que ya no existe (un barrio que se sacó del recorrido) deja el campo como estaba
  if (c instanceof HTMLSelectElement && c.selectedIndex < 0) (c as HTMLSelectElement).value = antes;
}

form.addEventListener('input', guardar);
form.addEventListener('change', (e) => {
  const { name } = e.target as HTMLInputElement;
  if (name !== 'entrega' && name !== 'barrio') return;
  datosEnvio.hidden = entrega() !== 'envio';
  pintarBoleto();
  anunciar(`${entrega() === 'envio' ? `Envío ${pesos(costoEnvio())}` : 'Retirás sin cargo'}. Total ${pesos(total())}.`);
});

// El error se asocia al campo solo mientras está a la vista: si no, el lector lo lee siempre
function marcar(c: HTMLInputElement, mal: boolean) {
  const error = $('#error-' + c.id)!;
  const ayuda = $('#ayuda-' + c.id);
  error.hidden = !mal;
  if (mal) c.setAttribute('aria-invalid', 'true');
  else c.removeAttribute('aria-invalid');
  const refs = [mal && error.id, ayuda?.id].filter(Boolean).join(' ');
  if (refs) c.setAttribute('aria-describedby', refs);
  else c.removeAttribute('aria-describedby');
}

function mensaje() {
  const texto = (id: string) => campo(id).value.trim();
  const { abierto, abre } = estadoServicio();
  const nota = texto('nota');
  return [
    `¡Hola Guaso! Soy ${texto('nombre')}. Quiero pedir:`,
    ...Object.entries(cantidades).map(([id, n]) => {
      const it = datos.catalogo[id];
      return `• ${n} × ${it.nombre} (${pesos(it.precio * n)})`;
    }),
    '',
    entrega() === 'envio'
      ? `Envío a ${texto('direccion')}, ${destino().nombre} (${pesos(costoEnvio())})`
      : 'Paso a retirar por el local',
    `*Total: ${pesos(total())}* · Pago: ${campo<HTMLSelectElement>('pago').value}`,
    ...(nota ? [`Aclaraciones: ${nota}`] : []),
    ...(!abierto && abre ? [`Es para cuando abran, ${abre}`] : []),
    `Boleto N.º ${serie}`,
  ].join('\n');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = campo('nombre');
  const direccion = campo('direccion');
  const sinItems = unidades() === 0;
  marcar(nombre, nombre.value.trim() === '');
  marcar(direccion, entrega() === 'envio' && direccion.value.trim() === '');
  $('#error-items')!.hidden = !sinItems;
  if (sinItems) return;
  const mal = $<HTMLInputElement>('[aria-invalid="true"]', form);
  if (mal) return mal.focus();

  const enlace = `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(mensaje())}`;
  // Si el navegador bloquea la ventana (pasa dentro de Instagram), queda el enlace a mano
  $<HTMLAnchorElement>('#mandado-enlace')!.href = enlace;
  mandado.hidden = false;
  window.open(enlace, '_blank', 'noopener');
});

$('#vaciar')!.addEventListener('click', () => {
  const ids = Object.keys(cantidades);
  cantidades = {};
  serie = nuevaSerie();
  $('#serie')!.textContent = serie;
  campo('nota').value = '';
  mandado.hidden = true;
  guardar();
  ids.forEach((id) => pintarControl(id, false));
  pintarBoleto();
  pintarBarra(false);
  anunciar('Boleto vacío. Gracias por tu pedido.');
  $('a', vacio)!.focus();
});

for (const id of ['nombre', 'direccion']) {
  campo(id).addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.hasAttribute('aria-invalid') && c.value.trim()) marcar(c, false);
  });
}

/* ---------------- Arranque ---------------- */

$('#serie')!.textContent = serie;
datosEnvio.hidden = entrega() !== 'envio';
pintar();
arrancado = true;
