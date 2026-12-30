import { svg } from './icons';
/** Un emblema per custode: lo stesso segno sulla carta del mondo e nella presentazione del duello. */
const D = [
  '<path d="M8.300 3h7.400L21 8.300v7.400L15.700 21H8.300L3 15.700V8.300z"/><path d="M10 7.500h4l2.500 2.500v4L14 16.500h-4L7.500 14v-4z"/><circle cx="12" cy="12" r="1.200"/>', // scudo ottagonale
  '<path d="M10 4h4c.5 5 3 7 4.500 10.500h-13C7 11 9.500 9 10 4zM4.500 14.500h15M12 17.500v1.500"/><path d="M3 5l2 2-2 2M21 5l-2 2 2 2"/>', // campana che tuona
  '<path d="M4 21V11l3-2 3 2v10M10 21V6l3-2 3 2v15M16 21v-7l2.500-1.500L21 14v7"/><path d="m12 9 1.500 3-1.500 2.500 1.500 3"/>', // colonne di basalto
  '<circle cx="8.500" cy="11" r="5"/><circle cx="17.500" cy="11" r="3.500"/><path d="M13.500 11h.5M3.500 11 1.500 9M8.500 3v3M8.500 16v5M5 19h7"/><circle cx="8.500" cy="11" r="1.700"/>', // occhiali da officina
  '<path d="M3 13 21 4l-6 17-3.500-6.500z"/><path d="M21 4 11.500 14.500M11.500 14.500 9 20l-.5-5"/>', // foglio piegato
  '<path d="M20.500 3.500 7 17l-3 3.500 3.500-3L21 4z"/><path d="M18 6c-6-3-13 1-13 6s8 3 9 7 5 1 6-2"/>', // ago e filo
  '<path d="m4 17 4-7 5 3 3-8 4 6"/><circle cx="4" cy="17" r="1.500"/><circle cx="8" cy="10" r="1.500"/><circle cx="13" cy="13" r="1.500"/><circle cx="16" cy="5" r="1.500"/><circle cx="20" cy="11" r="1.500"/>', // costellazione
  '<path d="M12 3c1.500 3 5 4 9 3-1 4-3 6-5 7 1 3 0 6-2 8-1-3-1.500-5-2-8-.5 3-1 5-2 8-2-2-3-5-2-8-2-1-4-3-5-7 4 1 7.500 0 9-3z"/>', // mantello a quattro lembi
  '<circle cx="12" cy="11" r="8"/><circle cx="13" cy="11" r="4.500"/><path d="M5 18.500h14l1.500 3h-17zM10 2.500h4"/>', // elmo da palombaro
  '<path d="M6 3h12M6 21h12M7 3c0 5 3.500 6 5 9-1.500 3-5 4-5 9M17 3c0 5-3.500 6-5 9 1.500 3 5 4 5 9"/><path d="M12 15v3"/>', // clessidra
  '<path d="M12 6c4 0 5.500 3 5 7.500S14.500 21 12 21s-4.500-3-5-7.500S8 6 12 6z"/><path d="M12 10v7M4 10 2.500 8M6.500 5 5.500 3M12 3.500V2M17.500 5l1-2M20 10l1.500-2"/>', // maschera con la fenditura
  '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3.400 1.312"/>', // aureola in dodici pezzi
];
export const EMBLEM = D.map((d) => svg(d, 'class="emb"'));
