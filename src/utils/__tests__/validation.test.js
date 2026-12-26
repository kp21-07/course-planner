import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateBackupJSON, normalizeSettings } from '../validation.js';

describe('validation utils', () => {
  it('validates a well-formed backup and falls back invalid userBranch', () => {
    const res = validateBackupJSON({
      plans: {
        main: {
          id: 'main',
          name: 'Main',
          semesters: [
            {
              id: 's1',
              name: 'SEMESTER I',
              courses: [{ id: 'c1', code: 'CS1010', title: 'Intro', credits: 4 }]
            }
          ]
        }
      },
      activePlanId: 'missing',
      userBranch: 'UNKNOWN_BRANCH'
    });
    assert.equal(res.valid, true);
    assert.equal(res.data.activePlanId, 'main');
    assert.equal(res.data.userBranch, 'CSE');
  });

  it('rejects invalid backup structures and invalid credits', () => {
    assert.equal(validateBackupJSON(null).valid, false);
    assert.equal(validateBackupJSON({ plans: {} }).valid, false);
    const badCredits = validateBackupJSON({
      plans: {
        main: {
          id: 'main',
          semesters: [
            {
              id: 's1',
              courses: [{ id: 'c1', title: 'Bad', credits: -3 }]
            }
          ]
        }
      }
    });
    assert.equal(badCredits.valid, false);
  });

  it('adds PMEH category when normalizing older settings backups', () => {
    const normalized = normalizeSettings({
      categories: [
        { code: 'IC', name: 'Institute Core', target: 42 },
        { code: 'PME', name: 'Program Major Elective', target: 19 }
      ]
    });
    const codes = normalized.categories.map((c) => c.code);
    assert.deepEqual(codes, ['IC', 'PME', 'PMEH']);
  });
});
