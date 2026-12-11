// Le sommaire des cours. Les cours déjà lus y sont marqués.
import { demarrerEcran } from './ecran';
import { chargerSuivi } from './suivi';
import { el } from './dom';

demarrerEcran();
void chargerSuivi().then((s) => {
  for (const a of document.querySelectorAll<HTMLElement>('[data-cours]')) if (s?.cours[a.dataset.cours!]) a.after(' ', el('span', { class: 'lu' }, 'déjà lu'));
});
