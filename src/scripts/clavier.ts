/** Le mini-clavier sous le champ de réponse : des touches qui écrivent là où est le curseur. */
import { EFFACER } from '../lib/icones';
import { el } from './dom';

/** `touches` : ce qui est écrit sur la touche, et ce qu'elle tape. Une touche « effacer » les suit. */
export function miniClavier(champ: HTMLInputElement, touches: readonly (readonly [string, string])[]): HTMLElement {
  const curseur = (): [number, number] => {
    const debut = champ.selectionStart ?? champ.value.length;
    return [debut, champ.selectionEnd ?? debut];
  };
  const touche = (attrs: Record<string, string>, faire: () => void, ...enfants: string[]) => {
    const b = el('button', { type: 'button', ...attrs }, ...enfants);
    b.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus dans le champ
    b.addEventListener('click', () => {
      faire();
      champ.focus();
    });
    return b;
  };
  return el(
    'div',
    { class: 'clavier', 'aria-label': 'Clavier' },
    ...touches.map(([label, valeur]) => touche({ class: 'touche', 'aria-label': `Insérer ${label}` }, () => champ.setRangeText(valeur, ...curseur(), 'end'), label)),
    touche({ class: 'touche effacer', 'aria-label': 'Effacer', html: EFFACER }, () => {
      const [debut, fin] = curseur();
      champ.setRangeText('', debut === fin && debut > 0 ? debut - 1 : debut, fin, 'end');
    }),
  );
}
