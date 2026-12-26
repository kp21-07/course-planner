// ============================================================
// EXCEL (SHEETJS) HELPERS FOR ODD/EVEN SEM PME IMPORT
// ============================================================

/**
 * Dynamically loads SheetJS (xlsx) from CDN if not already loaded.
 * @returns {Promise<any>} window.XLSX
 */
export function loadXLSX() {
  return new Promise((resolve, reject) => {
    if (window.XLSX) {
      resolve(window.XLSX);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    script.onload = () => resolve(window.XLSX);
    script.onerror = () => reject(new Error('Failed to load SheetJS'));
    document.head.appendChild(script);
  });
}

/**
 * Parses a specific worksheet tab from an XLSX workbook into PME course objects.
 * Returns { courses, error }.
 */
export async function parseCourseSheet(wb, sheetName, term, userBranch) {
  const XLSX = await loadXLSX();
  const ws = wb.Sheets[sheetName];
  if (!ws) {
    return { courses: [], error: `Sheet "${sheetName}" not found` };
  }

  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // Locate header row containing code + title/name/course
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 25); i++) {
    const rowStr = rows[i].map((c) => String(c).toLowerCase()).join(' ');
    if (
      rowStr.includes('code') &&
      (rowStr.includes('title') || rowStr.includes('name') || rowStr.includes('course'))
    ) {
      headerIdx = i;
      break;
    }
  }

  if (headerIdx === -1) {
    return { courses: [], error: `Could not find headers in "${sheetName}" tab` };
  }

  const headers = rows[headerIdx].map((h) => String(h).trim().toLowerCase());
  const findCol = (keywords) => headers.findIndex((h) => keywords.some((k) => h.includes(k)));

  const codeCol = findCol(['course code', 'code']);
  const titleCol = findCol(['course title', 'title', 'course name', 'name']);
  const ltpcCol = findCol(['ltpc', 'l-t-p-c']);
  const creditsCol = headers.findIndex(
    (h) => h.includes('credit') || /^cr\.?$/.test(h) || /\bcr\b/.test(h)
  );
  const slotCol = findCol(['slot']);
  const roomCol = findCol(['room', 'venue']);
  const instCol = findCol(['instructor', 'faculty', 'teacher']);
  const prereqCol = findCol(['prereq', 'pre-req']);
  const oeCol = findCol(['oe', 'open']);

  const parsed = [];
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const code = String(r[codeCol] ?? '').trim().toUpperCase();
    const title = String(r[titleCol] ?? '').trim();
    if (!code || !title || code.length < 3 || code.length > 12) continue;

    const ltpc = ltpcCol >= 0 ? String(r[ltpcCol] ?? '').trim() : '-';
    let credits = creditsCol >= 0 ? parseFloat(r[creditsCol]) : NaN;
    if (isNaN(credits) && ltpc.includes('-')) {
      const parts = ltpc.split('-');
      credits = parseFloat(parts[parts.length - 1]);
    }
    if (isNaN(credits) || credits <= 0) credits = 3;

    const prereqRaw = prereqCol >= 0 ? String(r[prereqCol] ?? '').trim() : '';
    const prereqs = prereqRaw ? prereqRaw.match(/[A-Z]{2,3}\d{3,4}[A-Z]?/g) || [] : [];

    parsed.push({
      code,
      title,
      ltpc: ltpc || String(credits),
      credits,
      term,
      branch: userBranch,
      category: 'PME',
      slot: slotCol >= 0 ? String(r[slotCol] ?? '-').trim() || '-' : '-',
      room: roomCol >= 0 ? String(r[roomCol] ?? '-').trim() || '-' : '-',
      instructor: instCol >= 0 ? String(r[instCol] ?? '-').trim() || '-' : '-',
      oe: oeCol >= 0 ? String(r[oeCol] ?? '').toLowerCase().includes('y') : false,
      prereqs: Array.from(new Set(prereqs))
    });
  }

  if (parsed.length === 0) {
    return { courses: [], error: `No courses found in "${sheetName}" tab` };
  }

  return { courses: parsed, error: null };
}