// Íconos en SVG, un solo trazo. Los usan las plantillas y el script del pedido.
const svg = (trazo: string, ancho = 3) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round">${trazo}</svg>`;

export const mas = svg('<path d="M12 5v14M5 12h14"/>');
export const menos = svg('<path d="M5 12h14"/>');
export const charla = svg('<path d="M4 19.5l1.3-3.9A8 8 0 1 1 8.6 19z"/><path d="M9 10.5h6M9 13.5h4"/>', 2.2);
