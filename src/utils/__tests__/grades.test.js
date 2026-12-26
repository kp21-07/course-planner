import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isNptelCourse,
  calcSGPA,
  calcWeightedTotal,
  calcTotalWeight,
  estimateGrade,
  calcNeededPercent,
  calcPredictedCGPABySem
} from '../grades.js';

describe('grades utils', () => {
  it('detects NPTEL / pass-fail courses', () => {
    assert.equal(isNptelCourse({ title: 'Intro to ML (NPTEL)', code: 'CS101' }), true);
    assert.equal(isNptelCourse({ title: 'Ethics', code: 'NPTEL-01' }), true);
    assert.equal(isNptelCourse({ title: 'Seminar', code: 'CS499', isPassFail: true }), true);
    assert.equal(isNptelCourse({ title: 'Operating Systems', code: 'CS3010' }), false);
  });

  it('calculates SGPA excluding disabled, P/F, Y, and N courses', () => {
    const courses = [
      { title: 'OS', code: 'CS3010', credits: 4, grade: 'S', enabled: true }, // 40
      { title: 'DB', code: 'CS3020', credits: 3, grade: 'A', enabled: true }, // 27
      { title: 'Disabled', code: 'CS3030', credits: 3, grade: 'E', enabled: false },
      { title: 'NPTEL Course', code: 'NPTEL1', credits: 3, grade: 'S', enabled: true },
      { title: 'Seminar', code: 'HS100', credits: 2, grade: 'Y', enabled: true },
      { title: 'Failed', code: 'MA100', credits: 4, grade: 'N', enabled: true }
    ];
    assert.equal(calcSGPA(courses), (40 + 27) / 7);
    assert.equal(calcSGPA([]), 0);
  });

  it('calculates weighted total and total weight', () => {
    const comps = [
      { score: 18, total: 20, weight: 20 },
      { score: 24, total: 30, weight: 30 },
      { score: 40, total: 50, weight: 50 },
      { score: 10, total: 0, weight: 10 } // zero total ignored for score
    ];
    assert.equal(calcWeightedTotal(comps), 18 + 24 + 40);
    assert.equal(calcTotalWeight(comps), 110);
    assert.equal(calcWeightedTotal([]), 0);
    assert.equal(calcTotalWeight([]), 0);
  });

  it('estimates letter grades from cutoffs', () => {
    assert.equal(estimateGrade(85), 'S');
    assert.equal(estimateGrade(75), 'A');
    assert.equal(estimateGrade(65), 'B');
    assert.equal(estimateGrade(55), 'C');
    assert.equal(estimateGrade(45), 'D');
    assert.equal(estimateGrade(35), 'E');
    assert.equal(estimateGrade(34.9), 'N');
    assert.equal(estimateGrade(90, { S: 92, A: 80 }), 'A');
  });

  it('computes needed percentage on remaining predicted components', () => {
    const secured = calcNeededPercent(
      [
        { score: 50, total: 50, weight: 50, status: 'given' },
        { score: 0, total: 50, weight: 50, status: 'pred' }
      ],
      45
    );
    assert.equal(secured.status, 'secured');

    const reachable = calcNeededPercent(
      [
        { score: 35, total: 50, weight: 50, status: 'given' },
        { score: 0, total: 50, weight: 50, status: 'pred' }
      ],
      75
    );
    assert.equal(reachable.status, 'reachable');
    assert.equal(reachable.neededPct, 80);

    const impossible = calcNeededPercent(
      [
        { score: 10, total: 50, weight: 50, status: 'given' },
        { score: 0, total: 50, weight: 50, status: 'pred' }
      ],
      85
    );
    assert.equal(impossible.status, 'impossible');

    const noPred = calcNeededPercent(
      [{ score: 40, total: 50, weight: 100, status: 'given' }],
      75
    );
    assert.equal(noPred.status, 'no_pred');
  });

  it('predicts CGPA using best grades when a category exceeds its target', () => {
    const categories = [{ code: 'OE', target: 6 }];
    const semesters = [
      {
        id: 'sem1',
        enabled: true,
        courses: [
          { id: 'c1', category: 'OE', credits: 3, grade: 'C', enabled: true }, // 7
          { id: 'c2', category: 'OE', credits: 3, grade: 'S', enabled: true } // 10
        ]
      },
      {
        id: 'sem2',
        enabled: false,
        courses: [
          // 9 total OE credits > 6 target -> should keep S (10) and A (9), drop C (7)
          { id: 'c3', category: 'OE', credits: 3, grade: 'A', enabled: true } // 9
        ]
      }
    ];
    const { predCgpaBySemId, hasCappedCategory } = calcPredictedCGPABySem(semesters, categories);
    assert.equal(hasCappedCategory, true);
    assert.equal(predCgpaBySemId.sem1, (7 + 10) / 2);
    assert.equal(predCgpaBySemId.sem2, (10 + 9) / 2);
  });
});
