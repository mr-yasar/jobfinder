// DEPRECATED: Scoring logic has been moved entirely to the backend.
// Use backend-computed fit score fields returned directly from API responses.
export function calcFit() {
  console.warn("calcFit is deprecated. Scoring should be computed on the backend.");
  return { score: 0, matched: [], missing: [], total: 0 };
}
