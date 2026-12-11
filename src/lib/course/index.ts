/** Les épreuves de la Course aux nombres, de la plus récente à la plus ancienne. */
import { E2016, E2017, E2018, E2019 } from './epreuves-2016-2019';
import { E2020, E2021, E2022JUIN, E2022MARS } from './epreuves-2020-2022';
import { E2023JUIN, E2023MARS, E2024JUIN, E2024MARS } from './epreuves-2023-2024';
import { E2025JUIN, E2025MARS, E2026MAI, E2026MARS } from './epreuves-2025-2026';
import { SURPRISE } from './adresses';
import type { Epreuve } from './base';

export const EPREUVES: Epreuve[] = [E2026MAI, E2026MARS, E2025JUIN, E2025MARS, E2024JUIN, E2024MARS, E2023JUIN, E2023MARS, E2022JUIN, E2022MARS, E2021, E2020, E2019, E2018, E2017, E2016];

export const epreuve = (id: string): Epreuve | undefined => EPREUVES.find((e) => e.id === id);

/**
 * L'épreuve surprise : à chaque rang, la question de ce rang dans une épreuve au hasard.
 * Elle reste donc de plus en plus difficile, comme les vraies.
 */
export function epreuveSurprise(hasard: () => number = Math.random): Epreuve {
  const questions: Epreuve['questions'] = [];
  for (let k = 0; k < 30; k++) {
    // Certains sujets posent la même question : on évite de la revoir dans la même course.
    const deja = new Set(questions.map((x) => x.enonce + (x.expression ?? '') + (x.figure ?? '')));
    const libres = EPREUVES.map((e) => e.questions[k]).filter((x) => !deja.has(x.enonce + (x.expression ?? '') + (x.figure ?? '')));
    questions.push(libres[Math.floor(hasard() * libres.length)]);
  }
  return { id: SURPRISE, annee: 0, minutes: 9, questions };
}
