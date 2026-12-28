/**
 * Sorts Power Ups into categories
 * @param {Array<React.ReactElement>} PowerUps
 * @param {Object} powerUps
 */
export const categorizePowerUps = (PowerUps, acc = {}) => {
  return (
    PowerUps?.length &&
    PowerUps.reduce(
      /**
       * @param {*} acc
       * @param {React.ReactElement} PowerUp
       */
      (acc, PowerUp) => {
        const prop = PowerUp.title ?? "Unknown";
        if (!acc[prop]) {
          acc[prop] = [];
        }
        acc[prop].push(PowerUp);
        return acc;
      },
      acc,
    )
  );
};
