import { svg } from './icons';
/** Un emblema per custode: lo stesso segno sulla carta del mondo e nella presentazione del duello. */
const D = [
  '<path d="M5 21V10a7 7 0 0 1 14 0v11z"/><path d="M9 21v-9a3 3 0 0 1 6 0v9M5 14h4M15 14h4"/>', // porta di città
  '<ellipse cx="12" cy="9" rx="7.5" ry="3.2"/><path d="M4.500 9v6c0 1.800 3.400 3.200 7.500 3.200s7.500-1.400 7.500-3.200V9"/><path d="m13 11.500-3 3.500h3.500L11 21"/>', // tamburo e saetta
  '<path d="M2 20 9 7l4 6 2.500-3.500L22 20z"/><path d="M8 15h.01M13 16.500h.01"/><circle cx="17.500" cy="5" r="2"/>', // montagna che guarda
  '<circle cx="12" cy="12" r="6"/><path d="M12 2.500V6M12 18v3.500M2.500 12H6M18 12h3.500M5.300 5.300l2.400 2.400M16.300 16.300l2.400 2.400M18.700 5.300l-2.400 2.400M7.700 16.300l-2.400 2.400"/><path d="m12 9.500-1.500 2.500h3L12 14.500"/>', // ingranaggio acceso
  '<path d="M3 13 21 4l-6 17-3.500-6.500z"/><path d="M21 4 11.500 14.500M11.500 14.500 9 20l-.5-5"/>', // foglio piegato
  '<path d="M4 4c8 0 8 7 3 8s-3 8 5 8 9-7 4-9 0-7 5-7"/>', // nastro
  '<circle cx="8" cy="16" r="4"/><path d="M11 13 21 3M13 16l7-6M8 11l6-7"/>', // cometa
  '<path d="M12 7v12M12 9C9 3 3 3 2.500 6c-.5 4 3 7 9.500 7 6.500 0 10-3 9.500-7C21 3 15 3 12 9z"/><path d="M12 13c-4 0-6 3-5 5s4 1 5-2c1 3 4 4 5 2s-1-5-5-5zM11 7 9.500 4M13 7l1.500-3"/>', // falena
  '<path d="M12 21v-6M12 15c-6 0-8-4-7-10l4 4M12 15c6 0 8-4 7-10l-4 4"/><circle cx="12" cy="15" r="2.300"/>', // morsa
  '<path d="M6 3h12M6 21h12M7 3c0 5 3.500 6 5 9-1.500 3-5 4-5 9M17 3c0 5-3.500 6-5 9 1.500 3 5 4 5 9"/><path d="M12 15v3"/>', // clessidra
  '<path d="M3 7c3-4 15-4 18 0v3l-3 3-2-3-2 4-2-4-2 4-2-4-2 3-3-3z"/><path d="m4 17 2-2 2 3 2-3 2 3 2-3 2 3 2-3 2 2c-2 4-14 4-16 0z"/>', // fauci
  '<circle cx="12" cy="12" r="4"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4M4.600 4.600l2.800 2.800M16.600 16.600l2.800 2.800M19.400 4.600l-2.800 2.800M7.400 16.600l-2.800 2.800"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', // mezzogiorno
];
export const EMBLEM = D.map((d) => svg(d, 'class="emb"'));
