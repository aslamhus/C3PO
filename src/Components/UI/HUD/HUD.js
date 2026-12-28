import React, { useRef } from "react";
import SettingsButton from "./Components/SettingsButton";
import "./hud.scss";
import useGameOptions from "../../GameOptions/hooks/useGameOptions";
import { useGameSound } from "../../hooks/useGameSound";
import MuteButton from "./Components/MuteButton";
import classNames from "classnames";
import TipModal from "../Modals/TipModal/TipModal";
import useControlPad from "../../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../../ControlPad/FocusAttributeManager";
import useFocusIn from "../../ControlPad/hooks/useFocusIn";

export default function HUD({ isMobile }) {
  const { setShowOptionsMenu } = useGameOptions();
  const hudRef = useRef();

  const handToNextScope = () => {};

  const { getHasFocusIn } = useFocusIn({ ref: hudRef });

  const {
    setCurrentFocus,
    clickCurrentFocus,
    getFocusContext,
    setScope,
    findScopeWithName,
    getInputStack,
    hasTraverseHistory,
    pushTraverseHistory,
    getTraverseStack,
    traverseScope,
    getClosestScope,
    getNextScope,
    getLastAction,
  } = useControlPad(
    "HUD",
    {
      up() {
        setCurrentFocus(getManager().getNext());
      },
      down() {
        setCurrentFocus(getManager().getNext());
      },
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getNext());
      },
      confirm() {},
      cancel() {},
    },
    true,
    {
      autoFocus: true,
      onActivate: (lastAction) => {
        // if (!getHasFocusIn()) {
        setCurrentFocus(getManager().setFocusItem(0));
        // }
      },
    },
  );

  const getManager = () => focusManagerRef.current;

  const focusManagerRef = useRef(
    new FocusAttributeManager(hudRef, getFocusContext(), {
      onNoNextInput: (nextIndex, direction, items) => {
        let closest = null;
        let lastAction = getLastAction().handlerName;
        switch (lastAction) {
          case "left":
            closest = getClosestScope("left");
            break;
          case "right":
            closest = getClosestScope("right");
            break;

          case "up":
            closest = getClosestScope("top");
            break;
          case "down":
            closest = getClosestScope("bottom");
            break;
        }
        if (closest) {
          traverseScope(closest);
        }
        return false;
      },
    }),
  );
  return (
    <>
      <div className="hud" ref={hudRef}>
        <HudRow className="header">
          {/* {!isMobile && ( */}
          {true && (
            <>
              <SettingsButton
                data-focus={0}
                data-focus-context={getFocusContext()}
                onClick={() => setShowOptionsMenu(true)}
              />
              <MuteButton
                data-focus={1}
                data-focus-context={getFocusContext()}
              />
            </>
          )}
        </HudRow>
        <HudRow style={{ flexGrow: 1 }}></HudRow>
        <HudRow className="footer"></HudRow>
        <TipModal />
      </div>
    </>
  );
}

const HudRow = ({ className, style, children }) => {
  const hudRowClassNames = classNames("hud-row", className);
  return (
    <div className={hudRowClassNames} style={style}>
      <div className="hud-row-inner-container" style={{ display: "flex" }}>
        {children}
      </div>
      <div></div>
    </div>
  );
};
