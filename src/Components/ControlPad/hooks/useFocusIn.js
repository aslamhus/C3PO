import React, { useEffect, useState, useRef } from "react";

export default function useFocusIn({ ref }) {
  const focusInRef = useRef(false);
  const [hasFocusIn, _setHasFocusIn] = useState(false);
  const setHasFocusIn = (value) => {
    _setHasFocusIn(value);
    focusInRef.current = value;
  };
  const getHasFocusIn = () => focusInRef.current;

  const handleFocusIn = (event) => setHasFocusIn(true);
  const handleFocusOut = (event) => setHasFocusIn(false);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.addEventListener("focusin", handleFocusIn);
    ref.current.addEventListener("focusout", handleFocusOut);
  }, [ref?.current]);

  useEffect(() => {
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  return { hasFocusIn, getHasFocusIn };
}
