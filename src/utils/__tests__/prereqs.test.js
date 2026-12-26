import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePrereqs } from '../prereqs.js';

describe('evaluatePrereqs', () => {
  it('handles courses without prerequisites', () => {
    const res = evaluatePrereqs({}, new Set(['CS1010']));
    assert.equal(res.hasPrereqs, false);
    assert.equal(res.met, true);
    assert.deepEqual(res.missingClauses, []);
  });

  it('evaluates nested AND / OR expressions', () => {
    const item = {
      prereqText: '(MA5001 AND MA5007) OR (CS2020A AND MA1011)'
    };
    assert.equal(evaluatePrereqs(item, new Set(['CS2020A', 'MA1011'])).met, true);
    assert.equal(evaluatePrereqs(item, new Set(['MA5001'])).met, false);
    assert.equal(evaluatePrereqs(item, new Set(['MA5001', 'MA5007'])).met, true);
  });

  it('treats slash-separated codes as OR', () => {
    const item = { prereqText: 'MA2040/MA2041/MA5007' };
    assert.equal(evaluatePrereqs(item, new Set(['MA2041'])).met, true);
    assert.equal(evaluatePrereqs(item, new Set(['CS1010'])).met, false);
  });

  it('lists only unmet clauses for top-level AND', () => {
    const item = { prereqText: 'CS2013, CS2030, and MA1011' };
    const res = evaluatePrereqs(item, new Set(['CS2013', 'MA1011']));
    assert.equal(res.met, false);
    assert.equal(res.missingClauses.length, 1);
    assert.equal(res.missingClauses[0].label, 'CS2030');
  });

  it('falls back to flat prereqs array when prereqText is missing', () => {
    const item = { prereqs: ['CS1010', 'MA1010'] };
    const res = evaluatePrereqs(item, new Set(['CS1010']));
    assert.equal(res.hasPrereqs, true);
    assert.equal(res.met, false);
    assert.deepEqual(res.missingClauses, [{ label: 'MA1010', codes: ['MA1010'] }]);
  });
});
