/** Website gateway budgets; hosted Auth endpoints have separate platform limits. */
export const LIMITS = {
  signin: { ip: [5, 60], email: [10, 900] },
  signup: { ip: [3, 3600], email: [3, 3600] },
  reset: { ip: [3, 3600], email: [3, 3600] },
} as const;