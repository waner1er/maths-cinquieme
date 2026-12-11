/**
 * Petits dessins du site, dans la main du renard : trait brun rond, aplats pastel.
 * Contenu d'un <svg viewBox="0 0 64 64"> dont le trait est donné par la page (voir
 * components/Icone.astro). `--aplat` (pastel) et `--blanc` sont
 * réglés dans site.css, de jour comme de nuit.
 */
const P = 'fill="var(--aplat)"';
const B = 'fill="var(--blanc)"';
const ENCRE = 'fill="currentColor" stroke="none"';
/** Deux yeux et un sourire. */
const visage = (x: number, y: number) => `<g class="visage"><circle cx="${x - 5}" cy="${y}" r="2" ${ENCRE}/><circle cx="${x + 5}" cy="${y}" r="2" ${ENCRE}/><path d="M${x - 2.5} ${y + 3.5}q2.5 2.6 5 0" stroke-width="2.4"/></g>`;
const pale = (angle: number, fond: string) => `<path d="M32 28V8c8 0 14 6 14 12 0 5-6 8-14 8z" ${fond} transform="rotate(${angle} 32 28)"/>`;

/** Une icône par chapitre (clés de `cleChapitre`), plus les automatismes. */
export const ICONES: Record<string, string> = {
  operations: `<path d="M9 20h16M17 12v16M39 20h16M11 40l12 12M23 40L11 52M39 46h16"/><circle cx="47" cy="38.5" r="2.4" ${ENCRE}/><circle cx="47" cy="53.5" r="2.4" ${ENCRE}/>`,
  'nombres-relatifs': `<path d="M26 37V12a6 6 0 0 1 12 0v25a12 12 0 1 1-12 0z" ${B}/><circle cx="32" cy="47" r="6" ${P}/><path d="M32 41V25M44 13h7M44 22h5M44 31h7"/>`,
  fractions: `<path d="M29 35V11a24 24 0 1 0 24 24z" ${P}/><path d="M37 27V7a20 20 0 0 1 20 20z" ${B}/>${visage(26, 43)}`,
  puissances: `<rect x="7" y="22" width="35" height="35" rx="7" ${P}/><path d="M18.7 22v35M30.300 22v35M7 33.700h35M7 45.300h35" stroke-width="2.400"/><path d="M48 12c1-5 9-5 9 0 0 4-9 6-9 11h9"/>`,
  'calcul-litteral': `<rect x="6" y="15" width="52" height="38" rx="8" ${B}/><path d="M8 20l19 16c3 2.500 7 2.500 10 0l19-16"/><circle cx="32" cy="36" r="11" ${P}/><path d="M28 32l8 8M36 32l-8 8"/>`,
  proportionnalite: `<path d="M32 12v42M21 55h22M13 22l38-6"/><path d="M5 37l8-15 8 15M43 31l8-15 8 15" stroke-width="2.400"/><path d="M4 37h18a9 8 0 0 1-18 0z" ${P}/><path d="M42 31h18a9 8 0 0 1-18 0z" ${B}/>`,
  statistiques: `<rect x="7" y="35" width="14" height="21" rx="4" ${P}/><rect x="25" y="9" width="14" height="47" rx="4" ${B}/><rect x="43" y="24" width="14" height="32" rx="4" ${P}/>`,
  probabilites: `<rect x="10" y="10" width="44" height="44" rx="13" ${P}/>${[[22, 22], [42, 22], [32, 32], [22, 42], [42, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" ${ENCRE}/>`).join('')}`,
  fonctions: `<path d="M11 8v45h45"/><path d="M17 45c9 0 10-27 21-27 7 0 8 9 16 5"/><circle cx="38" cy="18" r="5" ${P}/>`,
  reperage: `<path d="M32 58C20 44 13 35 13 26a19 19 0 0 1 38 0c0 9-7 18-19 32z" ${P}/>${visage(32, 25)}`,
  'aires-et-conversions': `<path d="M9 55V10l46 45z" ${P}/><path d="M21 44v-9l9 9z" ${B}/><path d="M9 24h5M9 34h5"/>`,
  solides: `<path d="M32 7l23 12-23 12L9 19z" ${B}/><path d="M9 19v25l23 13V31z" ${P}/><path d="M55 19v25L32 57V31z" ${B}/>`,
  'triangles-et-angles': `<path d="M9 52h25a25 25 0 0 0-8.400-18.600z" ${P}/><path d="M56 52H9L43 13"/>`,
  'symetrie-centrale': `<path d="M32 28v31"/>${pale(0, P)}${pale(90, B)}${pale(180, P)}${pale(270, B)}<circle cx="32" cy="28" r="3.500" ${ENCRE}/>`,
  'variables-et-sequences': `<path d="M18 17c-5 4-7 8-7 13v18a9 9 0 0 0 9 9h24a9 9 0 0 0 9-9V30c0-5-2-9-7-13z" ${P}/><rect x="17" y="7" width="30" height="10" rx="4" ${B}/><rect x="19" y="30" width="26" height="18" rx="5" ${B}/><path d="M28 44v-8M28 38c2-3 8-3 8 1v5" stroke-width="2.800"/>`,
  boucles: `<path d="M53 32a21 21 0 1 1-7-15.500"/><path d="M47 6v11H36"/><circle cx="32" cy="32" r="12.500" ${P}/>${visage(32, 31)}`,
  conditions: `<path d="M32 7v51M23 58h18"/><path d="M18 12h28l9 8-9 8H18z" ${P}/><path d="M46 33H18l-9 8 9 8h28z" ${B}/>`,
  'lutin-sur-une-grille': `<path d="M12 46c5-13 12-31 33-34 1 7-5 9-5 15 0 8 10 9 12 19z" ${P}/><rect x="7" y="44" width="50" height="12" rx="6" ${B}/><circle cx="47" cy="11" r="5.500" ${B}/>`,
  automatismes: `<path d="M37 6L13 37h15l-3 21 26-33H35z" ${P}/>`,
};

const svg = (vue: number, contenu: string) => `<svg viewBox="0 0 ${vue} ${vue}" aria-hidden="true" focusable="false">${contenu}</svg>`;
/** Empreinte du renard : de une (Découverte) à cinq (Défi). */
export const PATTE = svg(64, '<g fill="currentColor"><path d="M32 33c9 0 17 8 17 15 0 8-8 9-17 9s-17-1-17-9c0-7 8-15 17-15z"/><ellipse cx="11" cy="31" rx="6" ry="8" transform="rotate(-20 11 31)"/><ellipse cx="24" cy="17" rx="6" ry="9"/><ellipse cx="40" cy="17" rx="6" ry="9"/><ellipse cx="53" cy="31" rx="6" ry="8" transform="rotate(20 53 31)"/></g>');
/** Touche « effacer » du clavier de l'exercice. */
export const EFFACER = '<svg class="picto" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6.500-7zM11.500 9.500l5 5M16.500 9.500l-5 5"/></svg>';
