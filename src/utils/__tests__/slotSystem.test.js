import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MWF_TIMES,
  MWF_ROWS,
  TTH_TIMES,
  TTH_ROWS,
  parseSlotTokens,
  getConflictingTokens,
  findSlotClashes
} from '../../data/slotSystem.js';

describe('slotSystem', () => {
  it('parses compound slot strings and strips exam notes', () => {
    assert.deepEqual(parseSlotTokens('A+R2'), ['A', 'R2']);
    assert.deepEqual(parseSlotTokens('M + PA1 (Exam slot: I)'), ['M', 'PA1']);
    assert.deepEqual(parseSlotTokens('G (Tue) + PM4'), ['G', 'PM4']);
    assert.deepEqual(parseSlotTokens('-'), []);
    assert.deepEqual(parseSlotTokens(''), []);
  });

  it('detects lecture/lab overlaps and clashes', () => {
    assert.ok(getConflictingTokens('PA3').includes('Q'));
    assert.ok(getConflictingTokens('PA3').includes('R3'));

    const courses = [
      { id: '1', code: 'CS101', title: 'DSA', slot: 'PA3', enabled: true },
      { id: '2', code: 'CS102', title: 'Disabled', slot: 'A', enabled: false }
    ];
    assert.equal(findSlotClashes(courses, 'R3').length, 1);
    assert.equal(findSlotClashes(courses, 'A').length, 0);
  });

  it('keeps row colSpan sums aligned with time columns', () => {
    for (const row of MWF_ROWS) {
      const spanSum = row.labs.reduce((sum, cell) => sum + (cell.colSpan || cell.span), 0);
      assert.equal(spanSum, MWF_TIMES.length, `MWF row ${row.day} mismatch`);
    }
    for (const row of TTH_ROWS) {
      const spanSum = row.labs.reduce((sum, cell) => sum + (cell.colSpan || cell.span), 0);
      assert.equal(spanSum, TTH_TIMES.length, `TTh row ${row.day} mismatch`);
    }
  });
});
