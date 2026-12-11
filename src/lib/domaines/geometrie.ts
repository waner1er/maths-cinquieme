/** Domaine « Espace et géométrie » (phase 5). */
import { enregistrer } from '../registre';
import { ajouterFiches } from '../cours/base';
import { ajouterLecons } from '../lecons/base';
import { LECONS_GEOMETRIE } from '../lecons/geometrie';
import { abscisses } from '../generators/abscisses';
import { coordonnees } from '../generators/coordonnees';
import { aires } from '../generators/aires';
import { conversions } from '../generators/conversions';
import { volumes } from '../generators/volumes';
import { solides } from '../generators/solides';
import { triangles } from '../generators/triangles';
import { angles } from '../generators/angles';
import { symetrieCentrale } from '../generators/symetrie-centrale';
import { FICHES_GEOMETRIE } from '../cours/geometrie';

enregistrer({ abscisses, coordonnees, aires, conversions, volumes, solides, triangles, angles, 'symetrie-centrale': symetrieCentrale });
ajouterFiches(FICHES_GEOMETRIE);
ajouterLecons(LECONS_GEOMETRIE);
