import { useContext, useEffect } from "react";
import { C3POAnimateContext } from "./context/Context";
import C3POAnimate from "../../C3POAnimate";

/**
 *
 * @typedef {C3poAnimateReturnObject}
 * @property {Function} getAnimator
 *
 * @returns {C3poAnimateReturnObject}
 */
export default function useC3POAnimate({
  loaded,
  onLoad,
  getGameStage,
  isMobile,
}) {
  const [c3poRef, c3poAnimateRef] = useContext(C3POAnimateContext);
  /**
   * Get c3poRef, and dispatch loaded state
   *
   * @param {HTMLElement} el - the C3PO element
   */
  const refInitializer = (bodyElement) => {
    if (c3poRef.current instanceof HTMLElement || !bodyElement) {
      return;
    }
    c3poRef.current = bodyElement;
    c3poAnimateRef.current = new C3POAnimate(c3poRef, getGameStage, isMobile);
    runCallback();
  };

  const runCallback = () => {
    if (onLoad instanceof Function) {
      onLoad(c3poRef, c3poAnimateRef);
    }
  };

  const getBody = () => c3poRef.current;

  /**
   * Get Animator
   *
   * @returns {React.RefObject<C3POAnimate>}
   */
  const getAnimator = () => c3poAnimateRef.current;

  useEffect(() => {
    if (!loaded && c3poRef.current && c3poAnimateRef.current) {
      runCallback();
    }
  }, [loaded]);

  useEffect(() => {
    return () => {
      c3poRef.current = null;
      c3poAnimateRef.current = null;
    };
  }, []);

  return { getBody, getAnimator, ref: refInitializer, c3poAnimateRef };
}
