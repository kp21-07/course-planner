// ============================================================
// INITIAL DATA — BUILT FROM OFFICIAL IIT PALAKKAD CURRICULA
// Sources: cse.iitpkd.ac.in, ee.iitpkd.ac.in, mfdsai.iitpkd.ac.in,
//          me.iitpkd.ac.in, ce.iitpkd.ac.in
// ============================================================
import { BRANCH_TEMPLATES } from './branchTemplates';

export const INITIAL_PLANS = {
  cs_tpl: {
    id: 'main',
    name: 'CSE — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.CSE.semesters))
  },
  ds_tpl: {
    id: 'ds_tpl',
    name: 'DS — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.DS.semesters))
  },
  ee_tpl: {
    id: 'ee_tpl',
    name: 'EE — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.EE.semesters))
  },
  me_tpl: {
    id: 'me_tpl',
    name: 'ME — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.ME.semesters))
  },
  ce_tpl: {
    id: 'ce_tpl',
    name: 'CE — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.CE.semesters))
  },
  mme_tpl: {
    id: 'mme_tpl',
    name: 'MME — Standard Track',
    semesters: JSON.parse(JSON.stringify(BRANCH_TEMPLATES.MME.semesters))
  }
};

export const INITIAL_MARKS = {};
