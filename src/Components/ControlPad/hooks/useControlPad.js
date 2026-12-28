import { useContext, useEffect, useId, useState } from "react";
import { ControlPadContext } from "../Context/context";
import { tabWalk } from "../utils";
import * as types from "../types";
import ControlPadManager from "../ControlPadManager";
import InputScope from "../InputScope";

/**
 *
 *
 *
 * Use Control Pad
 *
 * Control pad is not opinionated. You could choose to tabwalk through focus indices,
 * or you could have an array of react refs you cycle through on up or down actions,
 * calling setCurrentFocus on each.
 *
 * @param {string} scopeName
 * @param {types.Handlers} inputHandlers
 * @param {boolean} isActive
 * @param {types.ControlOptions} options
 * @returns
 */
export default function useControlPad(
  scopeName,
  inputHandlers,
  isActive,
  options,
) {
  /**
   * @type {Array<React.RefObject<ControlPadManager>, React.RefObject<HTMLElement>>}
   */
  const [controlPadManagerRef, currentFocusRef] = useContext(ControlPadContext);
  const [scope] = useState(new InputScope(scopeName, inputHandlers, options));
  const { onSetFocus, onPush, onPop, onActivate, allowScopeTraversal } =
    options ?? {};

  /**
   * @param {HTMLElement} el
   * @returns
   */
  const setCurrentFocus = (el) => {
    if (!(el instanceof HTMLElement)) {
      // console.warn("Failed to set current focus, element was not found", el);
      return;
    }
    currentFocusRef.current = el;
    el.setAttribute("tabindex", "-1");
    el.focus({
      preventScroll: true,
      focusVisible: true,
    });
    if (onSetFocus instanceof Function) {
      onSetFocus(el);
    }
  };

  const getCurrentFocus = () => currentFocusRef.current;

  const getLastAction = () => controlPadManagerRef.current.getLastAction();

  const pushTraverseHistory = () =>
    controlPadManagerRef.current.pushTraverseHistory();

  const hasTraverseHistory = () =>
    controlPadManagerRef.current.getTraverseStack().length;

  /**
   * Checks if there is a next scope (besides the current)
   */
  const hasNextScope = () => {
    return controlPadManagerRef.current.getInputStack().length > 1;
  };
  /**
   * Traverse the scope (history)
   * @param {InputScope} scope
   * @returns
   */
  const traverseScope = (scope) =>
    controlPadManagerRef.current.traverseScope(scope);

  const getInputStack = () => {
    return controlPadManagerRef.current.getInputStack();
  };

  const getTraverseStack = () => {
    return controlPadManagerRef.current.getTraverseStack();
  };

  /**
   * Set the scope
   *
   * @param {string} scopeName
   */
  const setScope = (scopeName) => {
    controlPadManagerRef.current.setScope(scopeName);
  };

  const pop = () => {
    controlPadManagerRef.current.pop(scope);
    if (onPop instanceof Function) {
      onPop(scope);
    }
  };

  const push = () => {
    controlPadManagerRef.current.push(scope);
    if (onPush instanceof Function) {
      onPush(scope);
    }
  };

  const nextTab = () => {
    currentFocusRef.current = tabWalk(1);
  };

  const previousTab = () => {
    currentFocusRef.current = tabWalk(-1);
  };

  const getFocusContext = () => scope.getUniqid();

  const clickCurrentFocus = () => currentFocusRef.current?.click();

  const findScopeWithName = (name) =>
    controlPadManagerRef.current.findScopeWithName(name);

  /**
   * Get the next scope that isn't the current scope
   * @returns {InputScope|null}
   */
  const getNextScope = () => {
    const inputStack = getInputStack();
    // console.log("inputStack", inputStack);
    for (let i = inputStack.length - 1; i >= 0; i--) {
      // for (let i = 0; i < inputStack.length; i++) {
      const s = inputStack[i];
      // console.log(" ---s", s);
      if (s.getUniqid() !== scope.getUniqid()) {
        return s;
      }
    }
  };

  /**
   *
   * @param {string} position top|right|bottom|left
   * @param {Array<InputScope>} inputStack optional. Defaults to main input stack.
   * Usefull when you want to search within a specific slice of a stack
   */
  const getClosestScope = (position, inputStack = null) => {
    if (!inputStack) inputStack = getInputStack();
    const parent = scope.findScopeParentElement();
    const currentBounds = parent.getBoundingClientRect();
    let deltas = {};
    // note: counter-intuitively, we search for least distance of the
    // orthagonal position paremeter. i.e. for top we search for right or left
    // for right we search for
    let o, direction;
    switch (position) {
      case "top":
        o = "left";
        direction = 1;
        break;

      case "bottom":
        o = "left";
        direction = -1;
        break;

      case "right":
        o = "top";
        direction = -1;
        break;

      case "left":
        o = "top";
        direction = 1;
        break;

      default:
        throw new Error("Invalid position for closest scope");
    }
    for (let s of inputStack) {
      if (s.getUniqid() === scope.getUniqid()) continue;
      const bounds = s.findScopeParentElement()?.getBoundingClientRect();
      if (!bounds) continue;
      const orthDelta = Math.abs(currentBounds[o] - bounds[o]);
      // if (orthDelta == 0) continue;
      // check if the direction is negative or positive
      const positionDeltaSign = Math.sign(
        currentBounds[position] - bounds[position],
      );
      // console.log("delta", {
      //   orth: o,
      //   position,
      //   positionDeltaSign,
      //   orthDelta,
      //   direction,
      //   scopeName: s.getName(),
      // });
      if (positionDeltaSign != direction) continue;
      deltas[orthDelta] = s;
    }

    const min = Math.min(...Object.keys(deltas));
    return deltas[min];
  };

  /**
   * Find the scopes that aren't contained within a parent element
   * @param {HTMLElement} parent
   * @returns
   */
  const findScopesWithoutParent = (parent) => {
    return getInputStack().filter((s) => {
      const scopeParent = s.findScopeParentElement();
      if (parent == scopeParent) return false;
      return !parent.contains(scopeParent);
    });
  };

  const findScopesWithinParent = (parent, excludeCurrentScope = true) => {
    const scopes = getInputStack().filter((s) => {
      if (excludeCurrentScope && scope.getUniqid() == s.getUniqid())
        return false;
      const scopeParent = s.findScopeParentElement();
      if (parent == scopeParent) return false;
      return parent.contains(scopeParent);
    });
    return scopes;
  };

  const getLastTraverseScope = () => {
    const traverse = getTraverseStack();
    if (!Array.isArray(traverse) || !traverse?.length) return null;
    return traverse[traverse.length - 1];
  };

  useEffect(() => {
    if (isActive) {
      push();
    } else {
      pop();
    }
  }, [isActive]);

  useEffect(() => {
    return () => pop();
  }, []);

  return {
    nextTab,
    previousTab,
    setCurrentFocus,
    currentFocusRef,
    getFocusContext,
    clickCurrentFocus,
    traverseScope,
    pushTraverseHistory,
    getInputStack,
    getTraverseStack,
    getNextScope,
    getLastTraverseScope,
    hasTraverseHistory,
    hasNextScope,
    pop,
    push,
    setScope,
    findScopeWithName,
    getCurrentFocus,
    scope,
    getLastAction,
    getClosestScope,
    findScopesWithoutParent,
    findScopesWithinParent,
  };
}
