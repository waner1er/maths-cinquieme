// La page du compte, ou du jardin dans la version d'essai (src/pages/compte.astro).
import { LOCAL } from '../lib/local';
import { demarrerEcran } from './ecran';
import { ErreurApi, accorderUnivers, adresse, afficherCompte, api, avatarEleve, eleveConnecte, type Eleve } from './suivi';
import { univers } from './univers';

demarrerEcran();

const $ = <T extends HTMLElement>(selecteur: string) => document.querySelector<T>(selecteur)!;

/** Envoie un formulaire ; le message d'erreur s'affiche dans sa ligne « alerte ». */
function envoyer(formulaire: HTMLFormElement, faire: (valeurs: Record<string, string>) => Promise<void>) {
  const alerte = formulaire.querySelector<HTMLElement>('.alerte')!;
  const bouton = formulaire.querySelector<HTMLButtonElement>('button[type=submit]')!;
  formulaire.addEventListener('submit', async (e) => {
    e.preventDefault();
    alerte.textContent = '';
    const vide = [...formulaire.querySelectorAll<HTMLInputElement>('.champ')].find((c) => !c.value.trim());
    for (const c of formulaire.querySelectorAll('.champ')) c.toggleAttribute('aria-invalid', c === vide);
    if (vide) {
      alerte.textContent = `Remplis la case « ${vide.labels![0].firstChild!.textContent!.trim()} ».`;
      vide.focus();
      return;
    }
    bouton.disabled = true;
    try {
      await faire(Object.fromEntries(new FormData(formulaire)) as Record<string, string>);
    } catch (erreur) {
      alerte.textContent = erreur instanceof ErreurApi ? erreur.message : 'Une erreur est survenue. Réessaie.';
    } finally {
      bouton.disabled = false;
    }
  });
}

const versProgression = () => location.assign(adresse('progres'));

/** Version locale : déconnexion et mot de passe. */
function reglerCompte() {
  const deconnecter = $<HTMLButtonElement>('#deconnexion');
  deconnecter.addEventListener('click', async () => {
    try {
      await api('deconnexion', {});
      location.reload();
    } catch (erreur) {
      $('.connecte-ici > .alerte').textContent = (erreur as Error).message;
    }
  });
  const formulaireMdp = $<HTMLFormElement>('#mot-de-passe');
  envoyer(formulaireMdp, async ({ ancien, nouveau }) => {
    $('#mot-de-passe .reussite').textContent = '';
    await api('compte/mot-de-passe', { ancien, nouveau });
    formulaireMdp.reset();
    $('#mot-de-passe .reussite').textContent = 'C’est fait : ton mot de passe est changé.';
  });
}

function montrerEleve(e: Eleve) {
  const avatar = $('.avatar-eleve');
  avatar.innerHTML = avatarEleve(e);
  $('.pseudo').textContent = e.pseudo;
  for (const r of document.querySelectorAll<HTMLInputElement>('#porte-bonheur input')) r.checked = r.value === e.avatar;
  $('.connecte-ici').hidden = false;

  $('#porte-bonheur').addEventListener('change', async (ev) => {
    const alerte = $('#porte-bonheur .alerte');
    alerte.textContent = '';
    try {
      const choix = (ev.target as HTMLInputElement).value;
      await api('compte/avatar', { avatar: choix });
      e.avatar = choix;
      avatar.innerHTML = avatarEleve(e);
      void afficherCompte();
    } catch (erreur) {
      alerte.textContent = (erreur as Error).message;
    }
  });
  if (LOCAL) reglerCompte();
  else {
    // Pas de serveur : le fichier est fabriqué au moment du clic.
    const exporter = $<HTMLAnchorElement>('#export');
    exporter.addEventListener('click', async (ev) => {
      ev.preventDefault();
      const url = URL.createObjectURL(new Blob([JSON.stringify(await api('suivi'), null, 1)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = exporter.download;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  envoyer($<HTMLFormElement>('#suppression'), async ({ motDePasse }) => {
    await api('compte/supprimer', { motDePasse });
    location.assign(adresse(''));
  });
}

const eleve = await eleveConnecte();
$('.attente').remove();
if (eleve) montrerEleve(eleve);
else {
  $('.visiteur').hidden = false;
  if (LOCAL)
    envoyer($<HTMLFormElement>('#connexion'), async ({ pseudo, motDePasse }) => {
      const { eleve } = await api<{ eleve: Eleve }>('connexion', { pseudo, motDePasse });
      // Dans son univers, dès la page suivante.
      accorderUnivers(eleve);
      versProgression();
    });
  envoyer($<HTMLFormElement>('#inscription'), async ({ pseudo, motDePasse, avatar }) => {
    await api('inscription', { pseudo, motDePasse, avatar, univers: univers() });
    versProgression();
  });
}
