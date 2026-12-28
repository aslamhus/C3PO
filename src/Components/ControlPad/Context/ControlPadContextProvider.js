import React, { useEffect, useReducer, useRef, useLayoutEffect } from "react";
import { ControlPadContext } from "./context";
import ControlPadManager from "../ControlPadManager";

export default function ControlPadContextProvider({ children }) {
  const controlPadManagerRef = useRef(
    new ControlPadManager({
      onSet: (lastAction) => {
        const scope = controlPadManagerRef.current?.currentScope;
        if (scope?.getOptions()?.onActivate instanceof Function) {
          scope.getOptions().onActivate(lastAction);
        }
      },
      onPop: (popped, lastAction) => {
        // const scope = controlPadManagerRef.current?.currentScope;
        // if (scope?.getOptions()?.onActivate instanceof Function) {
        //   scope.getOptions().onActivate(lastAction);
        // }
      },
      onPush: (popped, lastAction) => {
        const scope = controlPadManagerRef.current?.currentScope;
        if (scope?.getOptions()?.onActivate instanceof Function) {
          scope.getOptions().onActivate(lastAction);
        }
      },
    }),
  );

  const handleWindowBlur = (event) => {
    lastFocusBeforeWindowBlurRef.current = document.activeElement;
  };

  const handleWindowFocus = (event) => {
    if (lastFocusBeforeWindowBlurRef.current) {
      lastFocusBeforeWindowBlurRef.current.focus();
    }
  };
  const lastFocusBeforeWindowBlurRef = useRef();

  const currentFocusRef = useRef(document.activeElement);

  const globalKeyPressListener = (event) => {
    const { key, code } = event;
    switch (key) {
      case "ArrowUp":
        controlPadManagerRef.current.up(event);
        break;
      case "ArrowDown":
        controlPadManagerRef.current.down(event);
        break;
      case "ArrowLeft":
        controlPadManagerRef.current.left(event);
        break;
      case "ArrowRight":
        controlPadManagerRef.current.right(event);
        break;
      case "Enter":
        controlPadManagerRef.current.confirm(event);
        break;
      case "Escape":
      case "Backspace":
        controlPadManagerRef.current.cancel(event);
        break;
    }
  };

  useLayoutEffect(() => {
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("keydown", globalKeyPressListener);
    return () => {
      document.removeEventListener("keydown", globalKeyPressListener);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, []);

  return (
    <ControlPadContext.Provider value={[controlPadManagerRef, currentFocusRef]}>
      {children}
    </ControlPadContext.Provider>
  );
}
