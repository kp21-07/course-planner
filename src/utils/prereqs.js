// ============================================================
// BOOLEAN PREREQUISITE EXPRESSION PARSER & EVALUATOR
// Handles real IIT Palakkad prereq strings with AND, OR, "/", "(...)"
// ============================================================

const CODE_RE = /\b[A-Z]{2,3}\d{3,4}[A-Z]?\b/g;

/**
 * Tokenizes a raw prereqText string into a clean boolean token stream:
 *   { type: 'CODE', value: 'CS2020A' }
 *   { type: 'AND' }
 *   { type: 'OR' }
 *   { type: 'LPAREN' }
 *   { type: 'RPAREN' }
 *
 * Handles:
 *   - "(MA5001 AND MA5007) OR (CS2020A AND MA1011) OR (CS5013)"
 *   - "MA2040/MA2041/MA5007/MA6001"  ("/" between codes => OR)
 *   - "ME2012: ... (or) CE2010: ..."  ("(or)" / "(and)" => operator)
 *   - "CS2013, CS2030, and MA1011 Or CS5107"  ("," between codes => AND)
 *   - Ignores descriptive titles, "GATE ...", "Yes;", "Equivalent", etc.
 */
function tokenizePrereq(rawText) {
  if (!rawText) return [];
  let s = String(rawText);

  // Strip "MTech/MS/PhD: No prerequisites" tail that confuses parsers
  s = s.replace(/\b(mtech|m\.?tech|ms|phd|pg)(\s*[/&,]\s*(mtech|m\.?tech|ms|phd|pg))*\s*:\s*(no|none|nil)\b.*/i, '');

  // Strip common English "X and Y" phrases inside course titles so they don't emit bogus ANDs
  s = s.replace(
    /\b(probability\s+and\s+statistics|linear\s+algebra\s+and\s+(one-variable\s+calculus|series)|data\s+structures\s+and\s+algorithms|design\s+and\s+analysis\s+of\s+algorithms|signals\s+and\s+systems|game\s+theory\s+and\s+mechanism\s+design|graph\s+theory\s+and\s+combinatorics|electrical\s+and\s+magnetic\s+circuits|measurements\s+and\s+instrumentation|fluid\s+mechanics\s+theory\s+and\s+practice|mechanics\s+of\s+solids\s*:?\s*theory\s+and\s+practice|structural\s+analysis\s+and\s+design|single\s+and\s+multivariable\s+calculus|heat\s+and\s+mass\s+transfer|artificial\s+intelligence\s*\/\s*machine\s+learning|materials\s+science\s+and\s+engineering|probability\s*-\s*statistics)\b/gi,
    ' '
  );

  // Strip common "(or)" and "(and)" used as inline operators before removing parens
  s = s.replace(/\(\s*or\s*\)/gi, ' __OR__ ');
  s = s.replace(/\(\s*and\s*\)/gi, ' __AND__ ');

  // Remove parenthetical notes that do NOT contain a course code (e.g. "(NPTEL)", "(for PG)")
  s = s.replace(/\(([^()]*)\)/g, (full, inner) => {
    CODE_RE.lastIndex = 0;
    return CODE_RE.test(inner) ? full : ' ';
  });

  // Extract raw tokens in order: parens, course codes, AND/OR words, "/", ","
  const rawTokenRe = /__OR__|__AND__|\(|\)|\b[A-Z]{2,3}\d{3,4}[A-Z]?\b|\band\b|\bor\b|\/|,/gi;
  const raw = [];
  let m;
  while ((m = rawTokenRe.exec(s)) !== null) {
    const tok = m[0];
    const up = tok.toUpperCase();
    if (tok === '(') raw.push({ type: 'LPAREN' });
    else if (tok === ')') raw.push({ type: 'RPAREN' });
    else if (up === '__OR__' || up === 'OR') raw.push({ type: 'OR', explicit: true });
    else if (up === '__AND__' || up === 'AND') raw.push({ type: 'AND', explicit: true });
    else if (tok === '/') raw.push({ type: 'SLASH', explicit: false });
    else if (tok === ',') raw.push({ type: 'AND', explicit: false });
    else if (/^[A-Z]{2,3}\d{3,4}[A-Z]?$/.test(up)) raw.push({ type: 'CODE', value: up });
  }

  const isOp = (t) => t && (t.type === 'AND' || t.type === 'OR' || t.type === 'SLASH');

  const cleaned = [];
  for (let i = 0; i < raw.length; i++) {
    const cur = raw[i];
    const prev = cleaned[cleaned.length - 1];

    if (isOp(cur)) {
      if (!prev || prev.type === 'LPAREN') continue;
      if (isOp(prev)) {
        // Explicit AND/OR always beats implicit "/" or ","
        if (cur.explicit && !prev.explicit) {
          cleaned[cleaned.length - 1] = cur;
        } else if (cur.explicit === prev.explicit) {
          cleaned[cleaned.length - 1] = cur;
        }
        continue;
      }
      cleaned.push(cur);
      continue;
    }

    if (cur.type === 'RPAREN') {
      while (cleaned.length && isOp(cleaned[cleaned.length - 1])) {
        cleaned.pop();
      }
      if (cleaned.length && cleaned[cleaned.length - 1].type === 'LPAREN') {
        cleaned.pop();
        continue;
      }
      cleaned.push(cur);
      continue;
    }

    if (cur.type === 'CODE' || cur.type === 'LPAREN') {
      if (prev && (prev.type === 'CODE' || prev.type === 'RPAREN')) {
        cleaned.push({ type: 'AND', explicit: false });
      }
      cleaned.push(cur);
    }
  }

  while (cleaned.length && isOp(cleaned[cleaned.length - 1])) {
    cleaned.pop();
  }

  let depth = 0;
  const balanced = [];
  for (const tok of cleaned) {
    if (tok.type === 'LPAREN') {
      depth++;
      balanced.push(tok);
    } else if (tok.type === 'RPAREN') {
      if (depth > 0) {
        depth--;
        balanced.push(tok);
      }
    } else {
      balanced.push(tok);
    }
  }
  while (depth > 0) {
    balanced.push({ type: 'RPAREN' });
    depth--;
  }

  return balanced;
}

/**
 * Recursive-descent parser with precedence:
 *   SLASH (tightest OR list: "MA2040/MA2041")
 *   > AND
 *   > OR (lowest)
 */
function parseExpression(tokens) {
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseOr() {
    let left = parseAnd();
    while (peek()?.type === 'OR') {
      consume();
      const right = parseAnd();
      if (!left) left = right;
      else if (right) {
        if (left.type === 'OR') left.items.push(right);
        else left = { type: 'OR', items: [left, right] };
      }
    }
    return left;
  }

  function parseAnd() {
    let left = parseSlash();
    while (peek()?.type === 'AND') {
      consume();
      const right = parseSlash();
      if (!left) left = right;
      else if (right) {
        if (left.type === 'AND') left.items.push(right);
        else left = { type: 'AND', items: [left, right] };
      }
    }
    return left;
  }

  function parseSlash() {
    let left = parsePrimary();
    while (peek()?.type === 'SLASH') {
      consume();
      const right = parsePrimary();
      if (!left) left = right;
      else if (right) {
        if (left.type === 'OR') left.items.push(right);
        else left = { type: 'OR', items: [left, right] };
      }
    }
    return left;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) return null;
    if (tok.type === 'CODE') {
      consume();
      return { type: 'CODE', value: tok.value };
    }
    if (tok.type === 'LPAREN') {
      consume();
      const inner = parseOr();
      if (peek()?.type === 'RPAREN') consume();
      return inner;
    }
    consume();
    return null;
  }

  return parseOr();
}

function evalNode(node, completedCodes) {
  if (!node) return true;
  if (node.type === 'CODE') return completedCodes.has(node.value);
  if (node.type === 'AND') return node.items.every((item) => evalNode(item, completedCodes));
  if (node.type === 'OR') return node.items.some((item) => evalNode(item, completedCodes));
  return true;
}

/**
 * Formats an unmet AST node into a concise readable array of missing clauses.
 * Each clause is an object: { codes: ['MA5007', 'MA2041'], isOr: true } or nested text.
 */
function formatNode(node) {
  if (!node) return '';
  if (node.type === 'CODE') return node.value;
  if (node.type === 'OR') {
    const parts = node.items.map((it) => (it.type === 'AND' ? `(${formatNode(it)})` : formatNode(it)));
    return Array.from(new Set(parts)).join(' / ');
  }
  if (node.type === 'AND') {
    const parts = node.items.map((it) => (it.type === 'OR' ? `(${formatNode(it)})` : formatNode(it)));
    return Array.from(new Set(parts)).join(', ');
  }
  return '';
}

function extractCodes(node, out = new Set()) {
  if (!node) return out;
  if (node.type === 'CODE') out.add(node.value);
  else if (node.items) node.items.forEach((it) => extractCodes(it, out));
  return out;
}

/**
 * Evaluates a course's prerequisite requirement against a Set of completed course codes.
 * Returns:
 *   {
 *     hasPrereqs: boolean,
 *     met: boolean,
 *     missingClauses: Array<{ label: string, codes: string[] }>,
 *     allCodes: string[]
 *   }
 */
export function evaluatePrereqs(item, completedCodes) {
  const rawText = item?.prereqText || '';
  const fallbackCodes = Array.isArray(item?.prereqs) ? item.prereqs : [];

  // Prefer parsing the boolean expression from raw prereqText
  const tokens = tokenizePrereq(rawText);
  const ast = tokens.length > 0 ? parseExpression(tokens) : null;

  if (ast) {
    const met = evalNode(ast, completedCodes);
    const allCodes = Array.from(extractCodes(ast));
    if (met) {
      return { hasPrereqs: true, met: true, missingClauses: [], allCodes };
    }
    // For top-level AND, only list the unmet sub-clauses!
    const unmetNodes =
      ast.type === 'AND'
        ? ast.items.filter((sub) => !evalNode(sub, completedCodes))
        : [ast];
    const missingClauses = unmetNodes.map((n) => ({
      label: formatNode(n),
      codes: Array.from(extractCodes(n))
    }));
    return { hasPrereqs: true, met: false, missingClauses, allCodes };
  }

  // Fallback to flat prereqs array (AND semantics) if no prereqText exists
  if (fallbackCodes.length === 0) {
    return { hasPrereqs: false, met: true, missingClauses: [], allCodes: [] };
  }
  const missing = fallbackCodes.filter((code) => !completedCodes.has(code.toUpperCase()));
  return {
    hasPrereqs: true,
    met: missing.length === 0,
    missingClauses: missing.map((code) => ({ label: code, codes: [code] })),
    allCodes: fallbackCodes
  };
}
