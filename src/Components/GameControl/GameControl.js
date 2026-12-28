import React, { useEffect } from "react";
import Clock from "./Clock/Clock";
import Radar from "./Radar";
import ControlStripGroup from "./ControlStripGroup";
import ViewScreen from "./ViewScreen/ViewScreen";
import AskQuestion from "./AskQuestion/AskQuestion";
import ControlKeypad from "../ControlKeypad/ControlKeypad";
import { useGame } from "../hooks/useGame";
import OptionsMenu from "../GameOptions/Components/OptionsMenu/OptionsMenu";
import "./game-control.css";
import { CONTROL_STRIP_TYPE } from "./hooks/useGameControl";
import ViewScreenPortalProvider from "./ViewScreen/Context/ViewScreenPortalProvider";

/**
 * GameControl (THE HUD)
 *
 * @component
 */
export default function GameControl({ children }) {
  const { stage, control } = useGame();
  const { gameControlRef } = control;

  // const renderCustomViewScreenComponents = (components) => {
  //   if (!components || components.length == 0) return null;
  //   return components?.map((component, index) => {
  //     return React.cloneElement(component, { key: index });
  //   });
  // };

  // useEffect(() => {
  //   if (stage.state.loaded) {
  //     control.setControlStripComponent(<Clock />, CONTROL_STRIP_TYPE.TERTIARY);
  //   }
  // }, [stage.state.loaded]);

  /**
   * Update game stage constraints when controls are toggled
   */
  useEffect(() => {
    if (control.state?.controls) {
      // update constraints

      stage.setConstraints({ x: [0, "50%"], y: [0, "100%"] });
    } else {
      // reset constraints
      stage.setConstraints({ x: [0, "100%"], y: [0, "100%"] });
    }
  }, [control?.state?.controls]);

  return (
    <>
      <OptionsMenu />
      <div
        className={`game-control-flex-wrap ${control.state?.controls ? " show" : " hide"}`}
        style={{
          "--control-show-animation-time": `${control.state.controlShowAnimationTime}s`,
        }}
      >
        <div className={`game-control-container`}>
          <div className="game-control-edge"></div>
          <div className="game-control" ref={gameControlRef}>
            <div className="control-row">
              <ControlStripGroup className="shadow">
                {/* TODO: add default static noise graphic when no component */}
                {control.state?.primaryControlStripComponent}
              </ControlStripGroup>
              <ControlStripGroup className="shadow">
                {control.state.secondaryControlStripComponent}
              </ControlStripGroup>
              <Radar className="shadow" />
            </div>
            <ViewScreen on={control.state.viewScreen}>
              {/* {renderCustomViewScreenComponents(
                control.state?.customViewScreenComponents,
              )} */}

              {/* Show Ask Question */}
              {!control.state.showKeypad && <AskQuestion control={control} />}
              {/* Show Keypad */}
              <ControlKeypad
                disabled={control.state.keypadDisabled}
                show={control.state.showKeypad}
                // onLoad={keypad.renderMenuButtons}
                charGroup={"lowercase"}
                disabledKeys={control.state?.disabledKeys}
                onPressChar={(...args) => {
                  /**
                   * args: char, binary,event
                   */
                  /**
                   * Any component can set the pressChar handler
                   * using the game control context when using the method
                   * toggleKeypad. See useGameControl.
                   *
                   * For instance, when you call toggleControls
                   * you can specify the onPressChar method:
                   *
                   * control.toggleKeypad(true, { onPressChar: myFunc });
                   *
                   * Eventually this should be handled by ControlKeypad's context.
                   */
                  if (control.state.onPressChar instanceof Function) {
                    control.state?.onPressChar(...args);
                  }
                }}
              />
              {children}
            </ViewScreen>
            <div className="control-row">
              <Radar className="shadow" />
              <ControlStripGroup className="shadow">
                {control.state?.tertiaryControlStripComponent}
              </ControlStripGroup>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
