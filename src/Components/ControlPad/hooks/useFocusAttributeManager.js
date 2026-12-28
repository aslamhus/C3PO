import React, { useRef } from "react";
import FocusAttributeManager from "../FocusAttributeManager";
import * as types from "../types";

/**
 * @param {React.RefObject} parentRef
 * @param {string} focusContext
 * @param {types.FocusManagerOptions} options
 * @returns
 */
export default function useFocusAttributeManager(
  parentRef,
  focusContext,
  options,
) {
  const focusManagerRef = useRef(
    new FocusAttributeManager(parentRef, focusContext, options),
  );

  /**
   * @returns {FocusAttributeManager}
   */
  const getManager = () => focusManagerRef.current;
  return { getManager };
}
