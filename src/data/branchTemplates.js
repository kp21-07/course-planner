// ============================================================
// OFFICIAL IIT PALAKKAD B.TECH CURRICULUM TEMPLATES
// CSE, DS, EE, ME, CE (2022) & MME (2026)
// ============================================================

const COMMON_SEM_1 = {
  id: 'sem1',
  name: 'SEMESTER I',
  term: 'Odd',
  dates: 'Sem I',
  enabled: false,
  courses: [
    { id: 'ic1', code: 'PH1030', title: 'Physics', category: 'IC', ltpc: '2-1-0-3', credits: 3, grade: 'S', enabled: true },
    { id: 'ic2', code: 'MA1011', title: 'Linear Algebra and Series', category: 'IC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
    { id: 'ic3', code: 'ME1130', title: 'Engineering Drawing', category: 'IC', ltpc: '1-0-3-3', credits: 3, grade: 'S', enabled: true },
    { id: 'ic4', code: 'ID1010', title: 'Ecology and Environment', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
    { id: 'ic5', code: 'ID1050A', title: 'Engineering Design', category: 'IC', ltpc: '1-0-3-3', credits: 3, grade: 'S', enabled: true },
    { id: 'ic6', code: 'ME1150', title: 'Mechanical Workshop', category: 'IC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
    { id: 'ic7', code: 'PH1130', title: 'Physics Lab', category: 'IC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true }
  ]
};

const COMMON_SEM_2 = {
  id: 'sem2',
  name: 'SEMESTER II',
  term: 'Even',
  dates: 'Sem II',
  enabled: false,
  courses: [
    { id: 'ic8', code: 'MA1021', title: 'Multivariable Calculus', category: 'IC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
    { id: 'ic9', code: 'CY1040', title: 'Basic Chemistry for Engineers', category: 'IC', ltpc: '2-1-0-3', credits: 3, grade: 'S', enabled: true },
    { id: 'ic10', code: 'HS1010', title: 'Technology and Society', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
    { id: 'ic11', code: 'CE1020', title: 'Engineering Mechanics', category: 'IC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
    { id: 'ic12', code: 'ID1110', title: 'Introduction to Programming', category: 'IC', ltpc: '2-0-3-4', credits: 4, grade: 'S', enabled: true },
    { id: 'ic13', code: 'EE1110', title: 'Electrical Workshop', category: 'IC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
    { id: 'ic14', code: 'CY1140', title: 'Chemistry Lab', category: 'IC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true }
  ]
};

export const BRANCH_TEMPLATES = {
  // ----------------------------------------------------------
  // COMPUTER SCIENCE & ENGINEERING (CSE)
  // ----------------------------------------------------------
  CSE: {
    name: 'B.Tech CSE Template (2022)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'cse3_1', code: 'CS2020A', title: 'Discrete Mathematics', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'cse3_2', code: 'CS2011', title: 'Foundations of Computing Systems', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse3_3', code: 'CS2111', title: 'Foundations of Computing Systems Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse3_4', code: 'CS2013', title: 'Systems Programming', category: 'PMC', ltpc: '1-0-3-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse3_5', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse3_6', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse3_7', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'cse4_1', code: 'CS2030', title: 'Data Structures and Algorithms', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse4_2', code: 'CS2130', title: 'Data Structures and Algorithms Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse4_3', code: 'CS3010', title: 'Operating Systems', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse4_4', code: 'CS3110', title: 'Operating Systems Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse4_5', code: 'DS2020', title: 'Introduction to Artificial Intelligence', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'cse4_6', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse4_7', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'cse5_1', code: 'CS3070', title: 'Design and Analysis of Algorithms', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'cse5_2', code: 'CS3050', title: 'Theory of Computation', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'cse5_3', code: 'CS3060', title: 'Computer Architecture', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse5_4', code: 'CS3160', title: 'Computer Architecture Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse5_5', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse5_6', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse5_7', code: '', title: 'OE 2', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'cse6_1', code: 'CS3040', title: 'Compiler Design', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse6_2', code: 'CS3140', title: 'Compiler Design Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'cse6_3', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse6_4', code: '', title: 'PME 3', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse6_5', code: '', title: 'OE 3', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse6_6', code: 'CS4110', title: 'Project I', category: 'PC', ltpc: '0-0-8-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'cse7_1', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse7_2', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse7_3', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse7_4', code: '', title: 'OE 4', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse7_5', code: 'ID4801', title: 'Project II', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'cse8_1', code: '', title: 'PME 6', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse8_2', code: '', title: 'PME 7 (1 cr)', category: 'PME', ltpc: '1-0-0-1', credits: 1, grade: 'S', enabled: true },
          { id: 'cse8_3', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'cse8_4', code: '', title: 'Project III', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      }
    ]
  },

  // ----------------------------------------------------------
  // DATA SCIENCE & ENGINEERING (DS)
  // ----------------------------------------------------------
  DS: {
    name: 'B.Tech DS Template (2022)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'ds3_1', code: 'DS1010', title: 'Introduction to Data Science and Engineering', category: 'PMC', ltpc: '1-0-0-1', credits: 1, grade: 'S', enabled: true },
          { id: 'ds3_2', code: 'CS2020A', title: 'Discrete Mathematics', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ds3_3', code: 'DS2010', title: 'Introduction to Optimization', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds3_4', code: 'DS2030', title: 'Data Structures and Algorithms for Data Science', category: 'PMC', ltpc: '3-0-3-5', credits: 5, grade: 'S', enabled: true },
          { id: 'ds3_5', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ds3_6', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds3_7', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'ds4_1', code: 'DS2020', title: 'Introduction to Artificial Intelligence', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ds4_2', code: 'DS2040', title: 'Computer Systems for Data Science', category: 'PMC', ltpc: '3-0-3-5', credits: 5, grade: 'S', enabled: true },
          { id: 'ds4_3', code: 'DS3020', title: 'Database Systems', category: 'PMC', ltpc: '3-0-3-5', credits: 5, grade: 'S', enabled: true },
          { id: 'ds4_4', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds4_5', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'ds5_1', code: 'DS3010', title: 'Introduction to Machine Learning', category: 'PMC', ltpc: '3-0-3-5', credits: 5, grade: 'S', enabled: true },
          { id: 'ds5_2', code: 'DS3030', title: 'Data Analytics', category: 'PMC', ltpc: '2-0-3-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ds5_3', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds5_4', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds5_5', code: '', title: 'OE 2', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'ds6_1', code: 'DS3040', title: 'Introduction to Deep Learning', category: 'PMC', ltpc: '3-0-3-5', credits: 5, grade: 'S', enabled: true },
          { id: 'ds6_2', code: 'DS3060', title: 'Artificial Intelligence Ethics', category: 'PMC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ds6_3', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds6_4', code: '', title: 'PME 3 (2 cr)', category: 'PME', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ds6_5', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'ds7_1', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds7_2', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds7_3', code: '', title: 'OE 3', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds7_4', code: '', title: 'OE 4', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds7_5', code: '', title: 'Project I', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'ds8_1', code: '', title: 'PME 6', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds8_2', code: '', title: 'PME 7', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds8_3', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ds8_4', code: '', title: 'Project II', category: 'PC', ltpc: '0-0-10-6', credits: 6, grade: 'S', enabled: true }
        ]
      }
    ]
  },

  // ----------------------------------------------------------
  // ELECTRICAL ENGINEERING (EE) — Official 2022 PDF
  // ----------------------------------------------------------
  EE: {
    name: 'B.Tech EE Template (2022)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'ee3_1', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee3_2', code: 'EE2070', title: 'Digital Systems', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee3_3', code: 'EE2030A', title: 'Electrical and Magnetic Circuits', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee3_4', code: 'EE2050A', title: 'Signals and Systems', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee3_5', code: 'EE3010A', title: 'Solid State Devices', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee3_6', code: 'EE2060A', title: 'Engineering Electromagnetics', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'ee4_1', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee4_2', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee4_3', code: 'EE3060A', title: 'Control Engineering', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee4_4', code: 'EE2040A', title: 'Analog Circuits Theory and Lab', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee4_5', code: 'EE2080', title: 'Microprocessor Systems Design and Interfacing', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee4_6', code: 'EE3020A', title: 'Digital Signal Processing', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'ee5_1', code: 'EE3030A', title: 'Measurements and Instrumentation', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee5_2', code: 'EE3050A', title: 'Principles of Communication', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee5_3', code: 'EE2020A', title: 'Electrical Machines', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee5_4', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ee5_5', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee5_6', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'ee6_1', code: 'EE3040A', title: 'Power Systems', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ee6_2', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee6_3', code: '', title: 'PME 3', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee6_4', code: '', title: 'OE 2', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee6_5', code: '', title: 'OE 3', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee6_6', code: '', title: 'Project I', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'ee7_1', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee7_2', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee7_3', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee7_4', code: '', title: 'OE 4', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'ee8_1', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee8_2', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ee8_3', code: '', title: 'Project II', category: 'PC', ltpc: '0-0-10-6', credits: 6, grade: 'S', enabled: true }
        ]
      }
    ]
  },

  // ----------------------------------------------------------
  // MECHANICAL ENGINEERING (ME) — Official 2022 PDF
  // ----------------------------------------------------------
  ME: {
    name: 'B.Tech ME Template (2022)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'me3_1', code: 'ME1020', title: 'Engineering Thermodynamics', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me3_2', code: 'ME2070', title: 'Dynamics', category: 'PMC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'me3_3', code: 'ME2080A', title: 'Materials Science and Engineering', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me3_4', code: 'ME2090', title: 'Mechanical Measurements: Theory and Practice', category: 'PMC', ltpc: '1-0-2-2', credits: 2, grade: 'S', enabled: true },
          { id: 'me3_5', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'me3_6', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me3_7', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me3_8', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'me4_1', code: 'ME2010', title: 'Fluid Mechanics Theory and Practice', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'me4_2', code: 'ME2030A', title: 'Manufacturing Processes-I', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me4_3', code: 'ME2012', title: 'Mechanics of Solids: Theory and Practice', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'me4_4', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me4_5', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me4_6', code: '', title: 'OE 2', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'me5_1', code: 'ME3050A', title: 'Heat and Mass Transfer', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me5_2', code: 'ME3070A', title: 'Design of Machine Elements', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'me5_3', code: 'ME3011', title: 'Manufacturing Processes-II', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me5_4', code: 'ME2060A', title: 'Mechanisms and Machines: Theory and Practice', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me5_5', code: 'ME3013', title: 'Energy Conversion Systems', category: 'PMC', ltpc: '3-1-0-4', credits: 4, grade: 'S', enabled: true },
          { id: 'me5_6', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'me6_1', code: 'ME3080', title: 'Automation in Manufacturing', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me6_2', code: 'ME4010A', title: 'Industrial Engineering and Operations Research', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me6_3', code: 'ME3110', title: 'Thermal Engineering Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'me6_4', code: 'ME3112', title: 'Manufacturing and Materials Engineering Lab', category: 'PMC', ltpc: '0-0-3-2', credits: 2, grade: 'S', enabled: true },
          { id: 'me6_5', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me6_6', code: '', title: 'PME 3', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me6_7', code: '', title: 'OE 3', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'me7_1', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me7_2', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me7_3', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me7_4', code: '', title: 'OE 4', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'me7_5', code: '', title: 'Project I', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'me8_1', code: '', title: 'Project II', category: 'PC', ltpc: '0-0-10-6', credits: 6, grade: 'S', enabled: true },
          { id: 'me8_2', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      }
    ]
  },

  // ----------------------------------------------------------
  // CIVIL ENGINEERING (CE) — Official 2022 PDF
  // ----------------------------------------------------------
  CE: {
    name: 'B.Tech CE Template (2022)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'ce3_1', code: 'CE2080A', title: 'Surveying Theory and Practice', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce3_2', code: 'CE2010', title: 'Strength of Materials', category: 'PMC', ltpc: '2-1-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce3_3', code: 'CE2030A', title: 'Introduction to Civil Engineering Materials', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce3_4', code: 'CE2150', title: 'Building Drawing and Modeling', category: 'PMC', ltpc: '0-0-2-1', credits: 1, grade: 'S', enabled: true },
          { id: 'ce3_5', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ce3_6', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce3_7', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce3_8', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'ce4_1', code: 'CE2020', title: 'Structural Analysis', category: 'PMC', ltpc: '2-1-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ce4_2', code: 'CE2060', title: 'Soil Mechanics', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ce4_3', code: 'CE2040', title: 'Hydraulic Engineering', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ce4_4', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce4_5', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce4_6', code: '', title: 'OE 2', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'ce5_1', code: 'CE3050A', title: 'Basic Reinforced Concrete Design', category: 'PMC', ltpc: '2-1-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce5_2', code: 'CE3070A', title: 'Geotechnical Engineering', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce5_3', code: 'CE3011', title: 'Transportation Planning and Traffic Engineering', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce5_4', code: 'CE3030', title: 'Environmental Engineering', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'ce5_5', code: 'CE3090A', title: 'Water Resources Engineering', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce5_6', code: 'CE3013', title: 'Construction Contracts and Estimation', category: 'PMC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'ce6_1', code: 'CE3012', title: 'Highway Engineering - Principles & Practices', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce6_2', code: 'CE3014', title: 'Construction Scheduling and Control', category: 'PMC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'ce6_3', code: 'CE3040A', title: 'Basic Structural Steel Design', category: 'PMC', ltpc: '2-1-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce6_4', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce6_5', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce6_6', code: '', title: 'OE 3 / Project I', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'ce7_1', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce7_2', code: '', title: 'PME 3', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce7_3', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce7_4', code: '', title: 'OE 4', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce7_5', code: '', title: 'Project I', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'ce8_1', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce8_2', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'ce8_3', code: '', title: 'Project II', category: 'PC', ltpc: '0-0-10-6', credits: 6, grade: 'S', enabled: true }
        ]
      }
    ]
  },

  // ----------------------------------------------------------
  // MATERIALS ENGINEERING (MME) — Official 2026 PDF
  // ----------------------------------------------------------
  MME: {
    name: 'B.Tech MME Template (2026)',
    semesters: [
      COMMON_SEM_1,
      COMMON_SEM_2,
      {
        id: 'sem3',
        name: 'SEMESTER III',
        term: 'Odd',
        dates: 'Sem III',
        enabled: false,
        courses: [
          { id: 'mm3_1', code: 'MM2XXX', title: 'Principles of Physical Metallurgy', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'mm3_2', code: 'MM2XXX', title: 'Thermodynamics of Materials', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm3_3', code: 'MM2XXX', title: 'Fundamentals of Polymers, Composites and Ceramics', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm3_4', code: 'MM2XXX', title: 'Mechanics of Materials', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm3_5', code: 'BT2010', title: 'Life Sciences', category: 'IC', ltpc: '2-0-0-2', credits: 2, grade: 'S', enabled: true },
          { id: 'mm3_6', code: '', title: 'SME 1', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm3_7', code: '', title: 'HSE 1', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem4',
        name: 'SEMESTER IV',
        term: 'Even',
        dates: 'Sem IV',
        enabled: false,
        courses: [
          { id: 'mm4_1', code: 'MM2XXX', title: 'Transport Phenomena and Kinetic Processes', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm4_2', code: 'MM2XXX', title: 'Electrochemical and Corrosion Engineering', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm4_3', code: 'MM2XXX', title: 'Mechanical Behaviour of Engineering Materials', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'mm4_4', code: 'MM2XXX', title: 'Materials Characterisation Techniques', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'mm4_5', code: '', title: 'SME 2', category: 'SME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm4_6', code: '', title: 'HSE 2', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem5',
        name: 'SEMESTER V',
        term: 'Odd',
        dates: 'Sem V',
        enabled: false,
        courses: [
          { id: 'mm5_1', code: 'MM3XXX', title: 'Materials Selection in Engineering Applications', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm5_2', code: 'MM3XXX', title: 'Ferrous and Nonferrous Extractive Metallurgy', category: 'PMC', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm5_3', code: 'MM3XXX', title: 'Machine Learning for Materials', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm5_4', code: 'MM3XXX', title: 'Electronic, Optical and Magnetic Materials', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'mm5_5', code: '', title: 'PME 1', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm5_6', code: '', title: 'OE 1', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem6',
        name: 'SEMESTER VI',
        term: 'Even',
        dates: 'Sem VI',
        enabled: false,
        courses: [
          { id: 'mm6_1', code: 'MM4XXX', title: 'Computational Materials Engineering', category: 'PMC', ltpc: '2-0-2-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm6_2', code: 'MM4XXX', title: 'Material Processing Techniques', category: 'PMC', ltpc: '3-0-2-4', credits: 4, grade: 'S', enabled: true },
          { id: 'mm6_3', code: 'MM4XXX', title: 'Industrial Lecture Series', category: 'PMC', ltpc: '1-0-0-1', credits: 1, grade: 'Y', isPassFail: true, enabled: true },
          { id: 'mm6_4', code: '', title: 'PME 2', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm6_5', code: '', title: 'PME 3', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm6_6', code: '', title: 'HSE 3', category: 'HSE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm6_7', code: '', title: 'OE 2 / Project I', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem7',
        name: 'SEMESTER VII',
        term: 'Odd',
        dates: 'Sem VII',
        enabled: false,
        courses: [
          { id: 'mm7_1', code: '', title: 'PME 4', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm7_2', code: '', title: 'PME 5', category: 'PME', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm7_3', code: '', title: 'Project I / OE 2', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm7_4', code: '', title: 'OE 3 / Project II', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm7_5', code: '', title: 'OE 4 / OE 3', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      },
      {
        id: 'sem8',
        name: 'SEMESTER VIII',
        term: 'Even',
        dates: 'Sem VIII',
        enabled: false,
        courses: [
          { id: 'mm8_1', code: '', title: 'Project II / OE 4', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm8_2', code: '', title: 'Project III / Project I', category: 'PC', ltpc: '0-0-5-3', credits: 3, grade: 'S', enabled: true },
          { id: 'mm8_3', code: '', title: 'OE 5', category: 'OE', ltpc: '3-0-0-3', credits: 3, grade: 'S', enabled: true }
        ]
      }
    ]
  }
};

/**
 * Helper to deep-clone a branch template into a fresh track object.
 */
export function createTrackFromBranch(branchCode, customName) {
  const tpl = BRANCH_TEMPLATES[branchCode] || BRANCH_TEMPLATES.CSE;
  const id = `track_${branchCode.toLowerCase()}_${Date.now()}`;
  return {
    id,
    name: customName || tpl.name,
    semesters: JSON.parse(JSON.stringify(tpl.semesters))
  };
}
