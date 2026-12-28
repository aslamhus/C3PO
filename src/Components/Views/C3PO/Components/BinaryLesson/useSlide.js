import React, { useState, useContext, useRef, useMemo } from "react";

export default function useSlide() {
  const [slide, _setSlide] = useState(-1);
  const slideRef = useRef(-1);
  const setSlide = (index) => {
    slideRef.current = index;
    _setSlide(index);
  };
  const slideResolverRef = useRef();

  const getResolver = () => slideResolverRef.current;

  const resolveSlide = () => {
    const resolve = getResolver();
    if (resolve instanceof Function) {
      resolve();
    } else {
      console.warn("resolver not ready yet");
    }
  };

  const start = () => {
    slideRef.current = -1;
    return next();
  };

  const next = () => {
    setSlide(slideRef.current + 1);
    return new Promise((resolve) => {
      slideResolverRef.current = resolve;
    });
  };

  const previous = () => {
    setSlide(slideRef.current - 1);
    return new Promise((resolve) => {
      slideResolverRef.current = resolve;
    });
  };

  return { slide, start, next, previous, resolveSlide };
}
