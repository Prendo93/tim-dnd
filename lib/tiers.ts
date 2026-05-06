// Pure helpers — no React, no client/server boundary.

export function relationshipTier(value: number): {
  label: string;
  color: string;
} {
  if (value <= 0) return { label: "IRREPARABLY DAMAGED", color: "#3a0a0a" };
  if (value <= 10) return { label: "Near Collapse", color: "#7a1d1d" };
  if (value <= 30) return { label: "Dangerous", color: "#b85c00" };
  if (value <= 50) return { label: "Tense", color: "#c0c00a" };
  if (value <= 70) return { label: "Warm", color: "#5fa052" };
  return { label: "Devoted Ally", color: "#f5c518" };
}

export function drunkennessTier(value: number): string {
  if (value <= 1) return "Sober";
  if (value <= 3) return "Warm";
  if (value <= 5) return "Courageous";
  if (value <= 7) return "Philosophical";
  if (value <= 9) return "Dangerous";
  if (value <= 11) return "Invincible";
  if (value <= 13) return "Speaking Too Honestly";
  return "Psychic Damage Zone";
}
