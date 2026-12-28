import React, { useRef } from "react";
import MenuButton from "../../../../UI/Buttons/MenuButton/MenuButton";
import { C3PO_VIEW_SCREENS } from "../../hooks/useC3PO";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faCode } from "@fortawesome/free-solid-svg-icons";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../../../../ControlPad/FocusAttributeManager";

export default function C3POControlStripMenu({
  showDictionary,
  showBinary,
  currentViewScreen,
  disabled,
}) {
  const ref = useRef();

  const {
    getFocusContext,
    setCurrentFocus,
    hasTraverseHistory,
    pushTraverseHistory,
    getClosestScope,
    traverseScope,
    getLastAction,
  } = useControlPad(
    "C3POControlStripMenu",
    {
      right() {
        setCurrentFocus(focusManagerRef.current.getNext());
      },
      left() {
        setCurrentFocus(focusManagerRef.current.getPrevious());
      },
      down() {
        let closest = getClosestScope("bottom");
        if (closest) {
          traverseScope(closest);
        }
      },
    },
    disabled,
    {
      onActivate: () => {
        setCurrentFocus(focusManagerRef.current.setFocusItem(0));
      },
    },
  );

  const focusManagerRef = useRef(
    new FocusAttributeManager(ref, getFocusContext(), {
      onNoNextInput: () => {
        let closest = null;
        let lastAction = getLastAction().handlerName;
        switch (lastAction) {
          case "left":
            closest = getClosestScope("left");
            break;
          case "right":
            closest = getClosestScope("right");
            break;
        }
        if (closest) {
          traverseScope(closest);
        }
      },
    }),
  );
  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        gap: "0.5rem",
      }}
    >
      <MenuButton
        title="Dictionary"
        onClick={showDictionary}
        active={currentViewScreen == C3PO_VIEW_SCREENS.DICT}
        disabled={disabled}
        data-focus={0}
        data-focus-context={getFocusContext()}
      >
        <FontAwesomeIcon icon={faBook} />
      </MenuButton>
      <MenuButton
        title="Binary Decoder"
        onClick={showBinary}
        active={currentViewScreen == C3PO_VIEW_SCREENS.BINARY}
        disabled={disabled}
        data-focus={1}
        data-focus-context={getFocusContext()}
      >
        <FontAwesomeIcon icon={faCode} />
      </MenuButton>
    </div>
  );
}
