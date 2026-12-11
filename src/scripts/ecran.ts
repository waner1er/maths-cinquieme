/** Démarre une page à part (cours, progression, compte), qui ne passe pas par app.ts. */
import { LOCAL } from '../lib/local';
import { garderChoix, installerRenard } from './avatar';
import { empilerFractions, suivreTypographie } from './dom';
import { afficherCompte } from './suivi';

export function demarrerEcran() {
  suivreTypographie();
  empilerFractions(document.querySelector('main')!);
  installerRenard();
  // Le choix de masquer le renard suit l'élève d'une page à l'autre.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a');
    if (!a || a.origin !== location.origin) return;
    const url = new URL(a.href);
    garderChoix(url);
    a.href = url.href;
  });
  if (LOCAL) void afficherCompte();
}
