import React, { useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./power-ups.scss";
import usePowerUps from "./hooks/usePowerUps";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";
import useFocusAttributeManager from "../../../../ControlPad/hooks/useFocusAttributeManager";
import PowerUps from "./PowerUps";

export default function PowerUpContainer({ onConsumeAny, disabled }) {
  const { state, removePowerUp } = usePowerUps();

  const { powerUps, disabledTypes } = state ?? {};

  const ref = useRef();

  const isActive = useMemo(() => {
    const allPowerUps = [];
    Object.values(powerUps).forEach((pups) => {
      allPowerUps.push(...pups);
    });
    return allPowerUps.length > 0;
  }, [powerUps, disabled, state]);

  const {
    getCurrentFocus,
    getFocusContext,
    clickCurrentFocus,
    setCurrentFocus,
    traverseScope,
    getNextScope,
    getInputStack,
    findScopeWithName,
    hasTraverseHistory,
    pushTraverseHistory,
    getLastAction,
    getClosestScope,
  } = useControlPad(
    "PowerUpContainer",
    {
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getNext());
      },
      up() {
        let closest = getClosestScope("top");
        if (closest) {
          traverseScope(closest);
        }
      },
      down() {
        let closest = getClosestScope("bottom");
        if (closest) {
          traverseScope(closest);
        }
      },
      cancel() {
        if (hasTraverseHistory()) {
          pushTraverseHistory();
        } else {
          traverseScope(getNextScope());
        }
      },
      confirm() {
        clickCurrentFocus();
      },
    },
    isActive,
    {
      onActivate: () => {
        setCurrentFocus(getManager().setFocusItem(0));
      },
    },
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {
    onNoNextInput: (nextIndex, direction, int) => {
      let closest = null;
      let lastAction = getLastAction().handlerName;
      switch (lastAction) {
        case "right":
          closest = getClosestScope("right");
          break;

        case "left":
          closest = getClosestScope("left");
          break;
      }
      if (closest) {
        traverseScope(closest);
      }
    },
  });

  const handleConsumeAnyPowerUp = (event, type) => {
    removePowerUp(type);
    if (onConsumeAny instanceof Function) {
      onConsumeAny(event, type);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: "70%" }}
      animate={{ opacity: 1, y: "0" }}
      transition={{ duration: 0.5, ease: "circOut", delay: 0.5 }}
      className="power-up-container"
      data-disabled={disabled}
      ref={ref}
    >
      <AnimatePresence>
        <PowerUps
          powerUps={powerUps}
          focusContext={getFocusContext()}
          onConsumeAny={handleConsumeAnyPowerUp}
          disabled={disabled}
          disabledTypes={disabledTypes}
        />
      </AnimatePresence>
    </motion.div>
  );
}
