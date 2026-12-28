import React, { useRef } from "react";
import { useGameControl } from "../../../../../GameControl/hooks/useGameControl";
import "./top-menu.scss";
import useControlPad from "../../../../../ControlPad/hooks/useControlPad";
import useFocusAttributeManager from "../../../../../ControlPad/hooks/useFocusAttributeManager";
import GameButton from "../../../../../UI/Buttons/GameButton";

export default function TopMenu({
  isOptionsMenuOpen,
  getInputStack,
  setShowOptionsMenu,
}) {
  const control = useGameControl();
  const ref = useRef();

  const {
    setCurrentFocus,
    getFocusContext,
    getLastAction,
    traverseScope,
    getClosestScope,
    findScopesWithinParent,
  } = useControlPad(
    "OptionsTopMenu",
    {
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getNext());
      },
      down() {
        let closest = getClosestScope("bottom", getInputStack());
        if (closest) {
          traverseScope(closest);
        }
      },
    },
    isOptionsMenuOpen,
    {
      onActivate() {
        setCurrentFocus(getManager().setFocusItem(0));
      },
    },
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {
    onNoNextInput() {
      let closest = null;
      const inputStack = getInputStack();
      const { handlerName } = getLastAction();
      switch (handlerName) {
        case "up":
          closest = getClosestScope("top", inputStack);
          break;
        case "down":
          closest = getClosestScope("bottom", inputStack);
          break;
        // case "left":
        //   closest = getClosestScope("left", inputStack);
        //   break;
        // case "right":
        //   closest = getClosestScope("right", inputStack);
        //   break;
      }
      if (closest) {
        traverseScope(closest);
      }
    },
  });

  const handleRestart = (event) => {
    event.preventDefault();
    control.endGame();
    setShowOptionsMenu(false);
  };

  return (
    <div className="options-top-menu" ref={ref}>
      <GameButton
        data-focus={0}
        data-focus-context={getFocusContext()}
        href="#"
        onClick={handleRestart}
      >
        Restart
      </GameButton>
      {/* <GameButton
        data-focus={1}
        data-focus-context={getFocusContext()}
        href="#"
        onClick={handleRestart}
      >
        Full screen
      </GameButton> */}
    </div>
  );
}
