import React, { useMemo } from "react";
import PowerUpType from "./PowerUpType";

export default function PowerUps({
  powerUps,
  onConsumeAny,
  disabled,
  disabledTypes = {},
  ...props
}) {
  const powerUpTypes = useMemo(() => {
    return Object.keys(powerUps ?? []);
  }, [powerUps]);

  return (
    <>
      {powerUpTypes?.length &&
        powerUpTypes.map((type, index) => {
          const PowerUps = powerUps[type] ?? [];
          const isDisabled = disabled || disabledTypes?.[type] || false;
          if (!PowerUps.length) return;
          return (
            <PowerUpType
              key={`power-up-type-${type}-${index}`}
              index={index}
              type={type}
              PowerUps={PowerUps}
              disabled={isDisabled}
              disabledTypes={disabledTypes}
              onConsumeAny={onConsumeAny}
              {...props}
            />
          );
        })}
    </>
  );
}
