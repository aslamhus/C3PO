import { useEffect, useRef } from "react";

export default function useResizeObserver({ ref, onResize }) {
  /*** @type {React.RefObject<ResizeObserver>} */
  const resizeObserverRef = useRef(null);

  const disconnect = () => resizeObserverRef.current.disconnect();

  const observe = (el, options = {}) =>
    resizeObserverRef.current.observe(el, options);

  useEffect(() => {
    if (ref.current) {
      resizeObserverRef.current = new ResizeObserver(onResize);
      resizeObserverRef.current.observe(ref.current);
    }
  }, [ref.current]);

  useEffect(() => {
    return () => resizeObserverRef.current.disconnect();
  }, []);

  return { resizeObserverRef, disconnect, observe };
}
