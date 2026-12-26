// ============================================================
// SAMPLE STARTER DATA (neutral placeholder; import your JSON backup to load yours)
// ============================================================

export const INITIAL_PLANS = {
  main: {
    id: 'main',
    name: 'Standard Track',
    semesters: [
      {
        id: 'sem1',
        name: 'SEMESTER I',
        term: 'Odd',
        dates: 'Term 1',
        enabled: true,
        courses: [
          { id: 'c1', code: 'MA1010', title: 'Calculus & Linear Algebra', category: 'IC', ltpc: '3-1-0-4', credits: 4, grade: 'A', enabled: true },
          { id: 'c2', code: 'PH1010', title: 'Introductory Physics', category: 'IC', ltpc: '2-1-0-3', credits: 3, grade: 'B', enabled: true },
          { id: 'c3', code: 'CS1010', title: 'Introduction to Programming', category: 'IC', ltpc: '2-0-3-4', credits: 4, grade: 'S', enabled: true },
          { id: 'c4', code: 'HS1010', title: 'Communication Skills', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'A', enabled: true }
        ]
      },
      {
        id: 'sem2',
        name: 'SEMESTER II',
        term: 'Even',
        dates: 'Term 2',
        enabled: true,
        courses: [
          { id: 'c5', code: 'CS2010', title: 'Data Structures & Algorithms', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'c6', code: 'CS2110', title: 'DSA Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'A', enabled: true },
          { id: 'c7', code: 'MA2010', title: 'Probability & Statistics', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'A', enabled: true },
          { id: 'c8', code: 'OE1010', title: 'Intro to Economics', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'B', enabled: true }
        ]
      },
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Term 3',
        enabled: false,
        courses: [
          { id: 'c9', code: 'CS3010', title: 'Operating Systems', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'A', enabled: true },
          { id: 'c10', code: 'CS3020', title: 'Computer Networks', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'c11', code: 'ID3010', title: 'Mini Project', category: 'PC', ltpc: '0-0-6-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Term 4',
        enabled: false,
        courses: [
          { id: 'c12', code: '', title: 'Open Elective / NPTEL', category: 'OE', ltpc: '3', credits: 3, grade: 'Y', enabled: true, isPassFail: true }
        ]
      }
    ]
  }
};

export const INITIAL_MARKS = {
  CS2010: [
    { id: 'm1', name: 'Quiz 1', date: '', score: 18, total: 20, weight: 20, status: 'given' },
    { id: 'm2', name: 'Mid Sem', date: '', score: 25, total: 30, weight: 30, status: 'given' },
    { id: 'm3', name: 'End Sem (Predicted)', date: '', score: 42, total: 50, weight: 50, status: 'pred' }
  ],
  MA2010: [
    { id: 'm4', name: 'Assignments', date: '', score: 19, total: 20, weight: 20, status: 'given' },
    { id: 'm5', name: 'Mid Sem', date: '', score: 24, total: 30, weight: 30, status: 'given' },
    { id: 'm6', name: 'End Sem', date: '', score: 38, total: 50, weight: 50, status: 'given' }
  ]
};
