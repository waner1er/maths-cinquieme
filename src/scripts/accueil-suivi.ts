/** Sur l'accueil d'un élève qui a un jardin (un compte, en local) : le conseil du moment et l'état de chaque fiche. */
import { lieuCours, lieuTheme, type Lieu } from '../lib/navigation';
import { ETATS, bilanNotions, conseils, etatTheme, themeParId, type Conseil } from '../lib/suivi';
import { charme } from '../lib/decors';
import { el } from './dom';
import { adresse, avatarEleve, chargerSuivi, eleveConnecte } from './suivi';

/** Ce qu'il y a à faire, en quelques mots. */
export const titreConseil = (c: Conseil): string =>
  ({ revoir: 'À retravailler', rafraichir: 'À rafraîchir', monter: 'Palier suivant', decouvrir: 'À découvrir' })[c.type] + ` : ${c.theme.titre}`;

/** Les boutons d'un conseil : le cours s'il faut le relire, puis l'entraînement. */
export function actionsConseil(c: Conseil, lien: (l: Lieu) => string): HTMLElement[] {
  const entrainer = el('a', { class: `bouton ${c.cours ? '' : 'principal'}`.trim(), href: lien(lieuTheme(c.theme, c.niveau, c.notion)) }, c.type === 'monter' ? 'Essayer' : c.notion ? '5 questions' : 'Première série');
  return [...(c.cours ? [el('a', { class: 'bouton principal', href: lien(lieuCours(c.theme)) }, 'Lire le cours')] : []), entrainer];
}

export async function installerSuiviAccueil(accueil: HTMLElement, lien: (l: Lieu) => string) {
  const e = await eleveConnecte();
  if (!e) return;
  const suivi = await chargerSuivi();
  if (!suivi) return;
  const [c] = conseils(suivi, Date.now(), 1);
  if (c) {
    accueil.querySelector('.ouverture')!.after(
      el(
        'section',
        { class: 'conseil-accueil', 'aria-label': 'Conseil du jour' },
        el('span', { class: 'pastille', html: avatarEleve(e) }),
        el('div', {}, el('p', { class: 'titre' }, titreConseil(c)), el('p', {}, c.raison)),
        el('div', { class: 'aides' }, ...actionsConseil(c, lien), el('a', { class: 'bouton', href: adresse('progres') }, 'Ma progression')),
      ),
    );
  }
  const bilans = bilanNotions(suivi);
  for (const carte of accueil.querySelectorAll<HTMLElement>('[data-theme]')) {
    const t = themeParId(carte.dataset.theme!);
    const etat = t && etatTheme(t, bilans);
    if (!etat || etat === 'nouveau') continue;
    carte.querySelector('.autocollant')!.innerHTML = charme(ETATS[etat].charme);
    const id = `etat-${t.id}`;
    carte.append(el('span', { class: `etat ${etat}`, id }, ETATS[etat].nom));
    carte.setAttribute('aria-describedby', id);
  }
}
