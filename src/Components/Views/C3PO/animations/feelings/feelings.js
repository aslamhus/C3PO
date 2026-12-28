export const C3POFeeling = {
  ["near-death"]: (energy) => energy <= 0.1 && energy > 0,
  dazed: (energy) => energy <= 0.25 && energy > 0.1,
  faint: (energy) => energy > 0.25 && energy < 0.5,
  normal: (energy) => energy >= 0.5 && energy < 0.7,
  well: (energy) => energy >= 0.7 && energy < 0.9,
  excellent: (energy) => energy >= 0.9,
};
