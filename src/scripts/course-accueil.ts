/** Le choix d'une épreuve : le record de l'élève sur chaque dossard. */
import { record } from '../lib/course/adresses';
import { demarrerEcran } from './ecran';
import { chargerSuivi } from './suivi';

demarrerEcran();
void chargerSuivi().then((suivi) => {
  if (!suivi) return;
  for (const d of document.querySelectorAll<HTMLElement>('.dossard')) {
    const r = record(suivi.series, d.dataset.epreuve!);
    if (r === null) continue;
    d.classList.add('couru');
    d.querySelector('.resultat')!.textContent = `${r} / 30`;
  }
});
