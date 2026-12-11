// Gérer les comptes depuis le terminal (nouvel élève, mot de passe oublié…) :
//   npm run comptes                          → liste des comptes
//   npm run comptes -- creer <pseudo>        → nouveau compte, mot de passe tiré au hasard
//   npm run comptes -- mot-de-passe <pseudo> → nouveau mot de passe, tiré au hasard
//   npm run comptes -- supprimer <pseudo> --oui → supprime le compte et sa progression
import { randomInt } from 'node:crypto';
import { ouvrirBdd } from './bdd.mjs';
import { cleDuPseudo, creerCompte, erreurMotDePasse, erreurPseudo, fermerSessions, hacher } from './comptes-eleves.mjs';

const [action = 'liste', pseudo = '', ...options] = process.argv.slice(2);
const bdd = ouvrirBdd();
const trouver = () => {
  const e = bdd.prepare('SELECT id, pseudo FROM eleves WHERE cle = ?').get(cleDuPseudo(pseudo));
  if (!e) {
    console.error(`Aucun compte « ${pseudo} ».`);
    process.exit(1);
  }
  return e;
};
const MOTS = ['renard', 'sakura', 'onigiri', 'daruma', 'nuage', 'etoile', 'lanterne', 'cerise', 'dragon', 'bambou', 'tortue', 'panda', 'mochi', 'grue', 'lapin', 'soleil', 'riviere', 'montagne', 'papillon', 'carpe'];
const tirer = () => [...Array(4)].map(() => MOTS[randomInt(MOTS.length)]).join('-') + `-${randomInt(100, 1000)}`;

if (action === 'liste') {
  const liste = bdd.prepare('SELECT pseudo, cree_le, (SELECT COUNT(*) FROM reponses r WHERE r.eleve = e.id) AS n FROM eleves e ORDER BY pseudo').all();
  if (!liste.length) console.log('Aucun compte pour le moment.');
  for (const e of liste) console.log(`${e.pseudo} : créé le ${new Date(e.cree_le).toLocaleDateString('fr-FR')}, ${e.n} réponses`);
} else if (action === 'creer') {
  let mdp = tirer();
  // Un mot de passe ne doit pas contenir le pseudo (« panda »…) : on tire à nouveau.
  while (!erreurPseudo(pseudo) && erreurMotDePasse(mdp, pseudo)) mdp = tirer();
  const r = await creerCompte(bdd, pseudo, mdp);
  if (r.erreur) {
    console.error(r.erreur);
    process.exitCode = 1;
  } else console.log(`Compte de ${r.pseudo} créé. Mot de passe : ${mdp}\nÀ changer ensuite sur la page « Mon compte ».`);
} else if (action === 'mot-de-passe') {
  const e = trouver();
  const nouveau = tirer();
  bdd.prepare('UPDATE eleves SET empreinte = ? WHERE id = ?').run(await hacher(nouveau), e.id);
  fermerSessions(bdd, e.id);
  console.log(`Nouveau mot de passe de ${e.pseudo} : ${nouveau}\nÀ changer ensuite sur la page « Mon compte ».`);
} else if (action === 'supprimer') {
  const e = trouver();
  if (!options.includes('--oui')) console.log(`Supprimer ${e.pseudo} et toute sa progression ? C’est définitif. Pour confirmer :\n  npm run comptes -- supprimer "${e.pseudo}" --oui`);
  else {
    bdd.prepare('DELETE FROM eleves WHERE id = ?').run(e.id);
    console.log(`Compte ${e.pseudo} supprimé.`);
  }
} else console.error('Actions : liste, creer <pseudo>, mot-de-passe <pseudo>, supprimer <pseudo>');
bdd.close();
