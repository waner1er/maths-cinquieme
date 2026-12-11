import { describe, expect, it } from 'vitest';
import { INFOS_AUTOMATISMES, INFOS_THEMES } from '../src/lib/catalogue';
import { nomEpreuve, nomSerieCourse, record, themeCourse } from '../src/lib/course/adresses';
import { bonneReponse, juger, q, type QuestionCourse } from '../src/lib/course/base';
import { Deroule, allure } from '../src/lib/course/deroule';
import { EPREUVES, epreuve, epreuveSurprise } from '../src/lib/course';

const NOTIONS = new Set([...INFOS_THEMES, ...INFOS_AUTOMATISMES].flatMap((t) => t.notions));
const statut = (question: QuestionCourse, saisie: string) => juger(question, saisie).statut;

/** Le calcul écrit, évalué par la machine, avec les priorités de la classe. */
function valeur(expression: string): number | null {
  const js = expression.replace(/(\d)[\s ](?=\d{3})/g, '$1').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  return /^[\d\s.*/+()-]+$/.test(js) ? (Function(`return (${js})`)() as number) : null;
}
const nombre = (t: string) => { const [n, d = '1'] = t.replace(/,/g, '.').replace(/−/g, '-').replace(/\s/g, '').split('/'); return Number(n) / Number(d); };

describe('les épreuves de la Course aux nombres', () => {
  it('ont chacune 30 questions et une adresse à elles', () => {
    expect(EPREUVES).toHaveLength(16);
    expect(new Set(EPREUVES.map((e) => e.id)).size).toBe(16);
    for (const e of EPREUVES) {
      expect(e.questions, e.id).toHaveLength(30);
      expect(e.id).toMatch(/^[a-z0-9-]+$/);
      expect(e.minutes).toBeGreaterThanOrEqual(8);
      expect(e.id).toBe([e.annee, ...(e.mois ? [e.mois] : [])].join('-'));
    }
    expect(epreuve('2026-mai')?.mois).toBe('mai');
    expect(epreuve('1999')).toBeUndefined();
  });

  it('acceptent leur propre réponse, et ont une explication', () => {
    for (const e of EPREUVES)
      e.questions.forEach((x, k) => {
        const ou = `${e.id}, question ${k + 1}`;
        for (const r of x.reponses) if (!x.irreductible || r === x.reponses[0]) expect(statut(x, r), `${ou} : ${r}`).toBe('juste');
        expect(x.explication.length, ou).toBeGreaterThan(5);
        expect(x.enonce, ou).not.toMatch(/undefined|NaN/);
        expect(x.figure ?? '', ou).not.toMatch(/undefined|NaN/);
        if (x.notion) expect(NOTIONS, `${ou} : ${x.notion}`).toContain(x.notion);
        if (x.choix) expect(x.choix, ou).toContain(x.reponses[0]);
      });
  });

  it('ont des calculs justes', () => {
    let verifies = 0;
    for (const e of EPREUVES)
      e.questions.forEach((x, k) => {
        if (!x.expression || x.choix) return;
        const ou = `${e.id}, question ${k + 1}`;
        if (x.expression.includes('…')) {
          const trou = x.expression.match(/^(.*…[^=]*) = (.*)$/) ?? x.expression.match(/^(.*) = (.*….*)$/);
          if (!trou || x.unite || x.reponses[0].includes('/')) return;
          const [a, b] = [trou[1], trou[2]].map((m) => valeur(m.replace('…', `(${nombre(x.reponses[0])})`).replace(/\((\d+)\)(?=\/)/, '$1')));
          if (a === null || b === null) return;
          verifies++;
          return expect(a, ou).toBeCloseTo(b, 9);
        }
        const v = valeur(x.expression);
        if (v === null) return;
        verifies++;
        expect(nombre(x.reponses[0]), `${ou} : ${x.expression}`).toBeCloseTo(v, 9);
      });
    expect(verifies).toBeGreaterThan(120);
  });

  it('se mélangent en une épreuve surprise, sans question en double', () => {
    for (let n = 0; n < 20; n++) {
      const { questions } = epreuveSurprise();
      expect(questions).toHaveLength(30);
      expect(new Set(questions).size).toBe(30);
      questions.forEach((x, k) => expect(EPREUVES.some((e) => e.questions[k] === x)).toBe(true));
    }
  });
});

describe('la correction', () => {
  it('lit les nombres comme un élève les écrit', () => {
    const x = q('', '1200,5', '', { u: 'cm²' });
    for (const s of ['1200,5', '1 200,5', '1200.5', ' 1200,50 ', '1200,5 cm²', '1200,5cm2']) expect(statut(x, s), s).toBe('juste');
    expect(statut(x, '1200')).toBe('faux');
    for (const s of ['abc', '600 + 600,5', '2 × 600,25', '1200,5 m', '']) expect(statut(x, s), s).toBe('invalide');
    expect(statut(q('', '−2', ''), '-2')).toBe('juste');
    expect(statut(q('', '−2', ''), '−2')).toBe('juste');
    expect(statut(q('', '16', '', { u: 'π cm²' }), '16π')).toBe('juste');
    expect(statut(q('', '62', '', { u: '°' }), '62°')).toBe('juste');
  });
  it('n’accepte une fraction que si la question la permet', () => {
    expect(statut(q('', '7,5', ''), '15/2')).toBe('invalide');
    const x = q('', '4/10|2/5', '');
    for (const s of ['4/10', '2/5', '0,4', '8/20']) expect(statut(x, s), s).toBe('juste');
    expect(statut(x, '1/4')).toBe('faux');
    expect(statut(x, '4/0')).toBe('invalide');
    const irr = q('', '5/3', '', { irr: true });
    expect(statut(irr, '5/3')).toBe('juste');
    expect(statut(irr, '25/15')).toBe('presque');
    expect(statut(irr, '3/5')).toBe('faux');
  });
  it('lit les durées, les intervalles et les expressions', () => {
    const d = q('', '1 h 50', '');
    expect(d.duree).toBe(true);
    expect(statut(d, '1 h 50')).toBe('juste');
    expect(statut(d, '2 h 10')).toBe('faux');
    expect(statut(d, 'h')).toBe('invalide');
    expect(statut(d, '0 h 110')).toBe('invalide');
    expect(statut(q('', '15 h 02', ''), '15 h 2')).toBe('juste');
    const i = q('', '3,05', '', { entre: [3, 3.1] });
    expect(['3,01', '3,0999', '3', '3,1', '3,10'].map((s) => statut(i, s))).toEqual(['juste', 'juste', 'faux', 'faux', 'faux']);
    const x = q('', '8,6x', '', { x: true });
    expect(statut(x, '8,6x')).toBe('juste');
    expect(statut(x, '5,2x + 3,4x')).toBe('presque');
    expect(statut(x, '8x')).toBe('faux');
  });
  it('écrit la bonne réponse avec son unité', () => {
    expect(bonneReponse(q('', '12', '', { u: 'cm' }))).toBe('12 cm');
    expect(bonneReponse(q('', '65', '', { u: '°' }))).toBe('65°');
    expect(bonneReponse(q('', '1,5|3/2', ''))).toBe('1,5');
  });
});

describe('le déroulé', () => {
  it('fait revenir à la fin les questions passées', () => {
    const d = new Deroule(3);
    expect(d.courante).toBe(0);
    d.passer();
    expect(d.courante).toBe(1);
    d.repondre('b');
    d.repondre('c');
    expect([d.courante, d.repondues, d.passable]).toEqual([0, 2, false]);
    d.passer();
    expect(d.courante).toBe(0);
    d.repondre('a');
    expect(d.courante).toBeNull();
    expect(d.reponses).toEqual(['a', 'b', 'c']);
    d.repondre('trop');
    expect(d.reponses).toEqual(['a', 'b', 'c']);
  });
  it('fait avancer le lièvre avec le temps', () => {
    expect([-1, 0, 30, 60, 90].map((t) => allure(t, 60))).toEqual([0, 0, 0.5, 1, 1]);
  });
});

describe('les noms et les records', () => {
  it('se lisent dans la progression', () => {
    expect(nomEpreuve('2026-mai')).toBe('mai 2026');
    expect(nomEpreuve('2019')).toBe('2019');
    expect(nomSerieCourse(themeCourse('2026-mai'))).toBe('Course aux nombres, mai 2026');
    expect(nomSerieCourse(themeCourse('surprise', true))).toBe('Course aux nombres, épreuve surprise (entraînement)');
  });
  it('gardent le meilleur score de la vraie course', () => {
    const series = [{ theme: 'can-2019', points: 12 }, { theme: 'can-2019', points: 20 }, { theme: 'can-2019-libre', points: 28 }, { theme: 'reduire', points: 30 }];
    expect(record(series, '2019')).toBe(20);
    expect(record(series, '2018')).toBeNull();
  });
});
