import React, { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
const renderPowerUps = (
  reactElement,
  onConsumeAny,
  { index, type, ...props },
) => {
  return React.cloneElement(reactElement, {
    key: `power-up-${type ?? reactElement?.type?.name}-${index}`,
    onConsume: (event) => {
      onConsumeAny(event, type);
      if (reactElement.props.onConsume instanceof Function) {
        reactElement.props.onConsume(event, type);
      }
    },
    ...props,
  });
};

export default function PowerUpType({
  index,
  type,
  PowerUps,
  onConsumeAny,
  focusContext,
  disabled,
  disabledTypes,
  ...props
}) {
  const PowerUp = useMemo(() => {
    if (!PowerUps.length) return;
    return PowerUps[0] ?? null;
  }, [PowerUps, disabled, disabledTypes]);

  // const PowerUpComponent = useMemo(() => {
  //   const [PowerUp] = PowerUps ?? [];
  //   if (!PowerUp) return;
  //   console.log("power up", PowerUp);
  //   return (

  //   );
  // }, [type, PowerUps]);

  useEffect(() => {
    // console.log("Disabled?", type, { disabled, disabledTypes });
  }, [disabled, disabledTypes]);
  return (
    <motion.div
      initial={{ opacity: 0, y: "40%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.5 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.5 * index }}
      className="power-up-type"
      tabIndex={-1}
      data-power-up-type={type}
    >
      <div className="power-up-count">{PowerUps.length}</div>
      <div className="power-ups">
        {PowerUps.length && (
          <PowerUp
            key={`power-up-${type}-${index}`}
            onConsume={(event) => {
              onConsumeAny(event, type);
              if (PowerUp?.props?.onConsume instanceof Function) {
                PowerUp?.props?.onConsume(event, type);
              }
            }}
            focusContext={focusContext}
            disabled={disabled}
            type={type}
            {...props}
          />
        )}
      </div>
    </motion.div>
  );
}
