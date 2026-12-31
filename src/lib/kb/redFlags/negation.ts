/**
 * Strips negated pertinent-negative phrases (e.g., "no fever, no flank pain",
 * "not muffled", "zero eye pain", "not on blood thinners") while carefully
 * preserving functional-loss emergency phrases ("cannot swallow", "can't speak",
 * "unable to urinate", "not been able to pee", "won't stop bleeding", "non-blanching").
 */
export function stripNegatedClauses(rawText: string): string {
  const protectedText = rawText
    // Protect functional-loss / positive emergency negations with sentinel tokens
    .replace(
      /\b(can'?t|cannot|unable\s+to)\s+(breathe|swallow|speak|talk|urinate|pee|walk|open\s+my\s+mouth|move)\b/gi,
      'UNABLE_TO_$2'
    )
    .replace(
      /\b(have\s+not|haven'?t|has\s+not|hasn'?t)\s+been\s+able\s+to\s+(urinate|pee|swallow|breathe|keep\s+water\s+down|keep\s+fluids\s+down)\b/gi,
      'UNABLE_TO_$2'
    )
    .replace(/\bwon'?t\s+stop\s+bleeding\b/gi, 'UNCONTROLLED_BLEEDING')
    .replace(/\bnon[- ]blanching\b/gi, 'NONBLANCHING_RASH');

  const clauses = protectedText.split(
    /(?<=[.;!?\n])|(?=\b(?:but|however|except|although|though)\b)/gi
  );
  const cleanedClauses = clauses.map((clause) => {
    // Strip individual negated noun/symptom phrases up to the next comma, "and I", or clause end
    let c = clause.replace(
      /\b(?:no|not|without|zero|denies?|denied|never\s+had|negative\s+for|no\s+history\s+of|no\s+signs?\s+of)\b(?:\s+(?:any|real|obvious|known))?\s+(?!able\s+to\b|been\s+able\b|let\s+up\b|getting\s+better\b|breaking\b|improving\b)[^,.;!?\n()]+/gi,
      ' '
    );
    // Also remove parenthetical negations like "(not muffled)" or "(not pregnant)"
    c = c.replace(/\(\s*(?:no|not|without|zero|none)[^)]*\)/gi, ' ');
    return c;
  });

  return cleanedClauses
    .join(' ')
    .replace(/UNABLE_TO_/g, 'unable to ')
    .replace(/UNCONTROLLED_BLEEDING/g, 'uncontrolled bleeding')
    .replace(/NONBLANCHING_RASH/g, 'non-blanching')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
