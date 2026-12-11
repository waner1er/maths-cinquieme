/** Domaine « Données, probabilités, proportionnalité ». */
import { enregistrer } from '../registre';
import { ajouterFiches } from '../cours/base';
import { ajouterLecons } from '../lecons/base';
import { LECONS_DONNEES } from '../lecons/donnees';
import { proportionnalite } from '../generators/proportionnalite';
import { pourcentages } from '../generators/pourcentages';
import { ratio } from '../generators/ratio';
import { effectifs } from '../generators/effectifs';
import { moyenne } from '../generators/moyenne';
import { diagrammes } from '../generators/diagrammes';
import { probabilitesVocabulaire } from '../generators/probabilites-vocabulaire';
import { probabilites } from '../generators/probabilites';
import { tableauxValeurs } from '../generators/tableaux-valeurs';
import { courbes } from '../generators/courbes';
import { FICHES_DONNEES } from '../cours/donnees';

enregistrer({ proportionnalite, pourcentages, ratio, effectifs, moyenne, diagrammes, 'probabilites-vocabulaire': probabilitesVocabulaire, probabilites, 'tableaux-valeurs': tableauxValeurs, courbes });
ajouterFiches(FICHES_DONNEES);
ajouterLecons(LECONS_DONNEES);
