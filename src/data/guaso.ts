// Todo el contenido del local vive acá. Es una demo: precios, dirección,
// teléfono y horarios son inventados.

export const local = {
  nombre: 'Guaso',
  linea: '381',
  bajada: 'Hamburguesas a la plancha',
  direccion: 'Santiago del Estero 1381',
  barrio: 'Barrio Norte, San Miguel de Tucumán',
  // Número de mentira: el chat de WhatsApp abre, pero no llega a nadie.
  whatsapp: '5493810000000',
  whatsappVisible: '381 000-0000',
  instagram: '@guaso.demo',
};

export const enlaceWhatsapp = (texto = '') =>
  `https://wa.me/${local.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

export type Linea = {
  id: string;
  numero: string;
  nombre: string;
  detalle: string;
  precio: number;
  foto: string;
  alt: string;
  veggie?: boolean;
};

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const lineas: Linea[] = [
  {
    id: 'simple',
    numero: '1',
    nombre: 'La Simple',
    detalle: 'Un smash de 110 g, cheddar, cebolla picada y salsa Guaso.',
    precio: 7900,
    foto: unsplash('1547584370-2cc98b8b8dc8'),
    alt: 'Hamburguesa de un medallón con cheddar derretido',
  },
  {
    id: 'doble',
    numero: '2',
    nombre: 'La Doble',
    detalle: 'Dos smash, doble cheddar, pepinos y cebolla a la plancha.',
    precio: 10900,
    foto: unsplash('1572802419224-296b0aeee0d9'),
    alt: 'Hamburguesa de doble medallón con cheddar, cebolla a la plancha y pepinos',
  },
  {
    id: 'triple',
    numero: '3',
    nombre: 'La Zafra',
    detalle: 'Tres smash, triple cheddar y panceta. Para hambre de cosecha.',
    precio: 13900,
    foto: unsplash('1564362411991-472954b39f56'),
    alt: 'Dos manos sostienen una hamburguesa de varios medallones con cheddar y panceta',
  },
  {
    id: 'ahumada',
    numero: '4',
    nombre: 'La Ahumada',
    detalle: 'Doble smash, panceta crocante, cheddar y barbacoa de algarroba.',
    precio: 12400,
    foto: unsplash('1553979459-d2229ba7433b'),
    alt: 'Hamburguesa doble con panceta, cheddar y salsa',
  },
  {
    id: 'verde',
    numero: '5',
    nombre: 'La Verde',
    detalle: 'Medallón de lentejas y quinoa, queso, tomate, lechuga y alioli.',
    precio: 9900,
    foto: unsplash('1520072959219-c595dc870360'),
    alt: 'Hamburguesa con medallón de quinoa, tomate, queso y hojas verdes',
    veggie: true,
  },
];

export const delMes: Linea = {
  id: 'tafi',
  numero: 'E',
  nombre: 'La Tafí',
  detalle:
    'Doble smash, queso de Tafí fundido, cebolla caramelizada y mayonesa de limón tucumano.',
  precio: 12900,
  foto: unsplash('1639020715088-e7afebe6cb25'),
  alt: 'Hamburguesa doble con queso fundido y aros de cebolla morada',
};

export type Extra = { id: string; nombre: string; detalle: string; precio: number };

export const combinaciones: Extra[] = [
  { id: 'papas', nombre: 'Papas', detalle: 'Cortadas en el día, doble cocción.', precio: 3500 },
  { id: 'papas-guaso', nombre: 'Papas Guaso', detalle: 'Con cheddar, panceta y verdeo.', precio: 6200 },
  { id: 'aros', nombre: 'Aros de cebolla', detalle: 'Rebozados en cerveza, con alioli.', precio: 4200 },
  { id: 'limonada', nombre: 'Limonada tucumana', detalle: 'Limón exprimido, menta y jengibre. 500 ml.', precio: 3900 },
  { id: 'gaseosa', nombre: 'Gaseosa', detalle: 'Lata de 354 ml.', precio: 2800 },
  { id: 'agua', nombre: 'Agua', detalle: 'Con o sin gas, 500 ml.', precio: 2200 },
];

export type Parada = { id: string; nombre: string; envio: number; demora: string };

// El recorrido sale del local y se aleja. El costo es por pedido.
export const recorrido: Parada[] = [
  { id: 'local', nombre: 'Retiro en el local', envio: 0, demora: '15 a 20 min' },
  { id: 'norte', nombre: 'Barrio Norte', envio: 1200, demora: '20 a 30 min' },
  { id: 'centro', nombre: 'Centro', envio: 1500, demora: '25 a 35 min' },
  { id: 'sur', nombre: 'Barrio Sur', envio: 1500, demora: '25 a 35 min' },
  { id: 'parque', nombre: 'Parque 9 de Julio', envio: 2000, demora: '30 a 40 min' },
  { id: 'yb', nombre: 'Yerba Buena', envio: 3500, demora: '40 a 50 min' },
];

// Horario de servicio. 0 = domingo. Las horas pasadas la medianoche
// se escriben como 24:30, 26:00, etc.
export type Turno = { dia: number; abre: string; cierra: string };
export const horario: Turno[] = [
  { dia: 0, abre: '19:30', cierra: '24:30' },
  { dia: 2, abre: '19:30', cierra: '24:30' },
  { dia: 3, abre: '19:30', cierra: '24:30' },
  { dia: 4, abre: '19:30', cierra: '24:30' },
  { dia: 5, abre: '19:30', cierra: '26:00' },
  { dia: 6, abre: '19:30', cierra: '26:00' },
];

export const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// 24:30 se muestra como 00:30
export const hora = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return `${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const pesos = (n: number) => '$' + n.toLocaleString('es-AR');
