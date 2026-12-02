/** Page informatique.html : « Pensée informatique » (phase 6). */
import { enregistrer } from '../registre';
import { ajouterFiches } from '../cours/base';
import { variables } from '../generators/variables';
import { entreesSorties } from '../generators/entrees-sorties';
import { boucles } from '../generators/boucles';
import { conditions } from '../generators/conditions';
import { bouclesConditions } from '../generators/boucles-conditions';
import { lutin } from '../generators/lutin';
import { lutinBoucles } from '../generators/lutin-boucles';
import { FICHES_INFORMATIQUE } from '../cours/informatique';

enregistrer({ variables, 'entrees-sorties': entreesSorties, boucles, conditions, 'boucles-conditions': bouclesConditions, lutin, 'lutin-boucles': lutinBoucles });
ajouterFiches(FICHES_INFORMATIQUE);
