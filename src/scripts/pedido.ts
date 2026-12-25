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
  }
  lista.hidden = ids.length === 0;
  vacio.hidden = ids.length > 0;

  const sub = subtotal();
  const env = costoEnvio();
  $('#subtotal')!.textContent = pesos(sub);
  $('#envio')!.textContent = env === 0 ? (entrega() === 'retiro' ? 'Retirás vos' : 'Sin cargo') : pesos(env);
  $('#total')!.textContent = pesos(sub + (sub > 0 ? env : 0));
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

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-sumar],[data-restar]');
  if (!b) return;
  if (b.dataset.sumar) cambiar(b.dataset.sumar, 1);
  else if (b.dataset.restar) cambiar(b.dataset.restar, -1);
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

function verLinea(id: string) {
  cargarFotos();
  for (const c of chapas) {
    const activa = c.dataset.linea === id;
    c.dataset.activa = String(activa);
    c.querySelector('.chapa-elegir')!.setAttribute('aria-pressed', String(activa));
  }
  for (const img of fotos) {
    const activa = img.dataset.foto === id;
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
