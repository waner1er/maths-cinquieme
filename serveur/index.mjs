// La version locale : le site construit (dist-local/) et son API, sur cet ordinateur.
//   npm run local              → http://localhost:4322, pour cet ordinateur seulement
//   npm run local -- --reseau  → aussi pour les autres appareils de la maison (tablette…)
import { networkInterfaces } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHEMIN_BDD, ouvrirBdd } from './bdd.mjs';
import { creerServeur } from './serveur.mjs';

const PORT = Number(process.env.PORT ?? 4322);
const reseau = process.argv.includes('--reseau');

creerServeur(resolve(dirname(fileURLToPath(import.meta.url)), '../dist-local'), ouvrirBdd())
  .on('error', (e) => {
    console.error(e.code === 'EADDRINUSE' ? `Le port ${PORT} est déjà pris : le site tourne peut-être déjà. Sinon : PORT=5000 npm run local` : e);
    process.exit(1);
  })
  .listen(PORT, reseau ? '0.0.0.0' : '127.0.0.1', () => {
    console.log(`Maths 5e : http://localhost:${PORT}`);
    if (reseau) for (const i of Object.values(networkInterfaces()).flat()) if (i.family === 'IPv4' && !i.internal) console.log(`Sur le réseau de la maison : http://${i.address}:${PORT}`);
    console.log(`Progression enregistrée dans ${CHEMIN_BDD}`);
  });
