import React, { useEffect, useRef } from "react";

import { animateStars } from "../stars-animation";
export default function SpaceBackground() {
  const ref = useRef();

  useEffect(() => {
    if (!ref.current) return;
    const stars = animateStars(ref.current);
    stars.start();
    return () => {
      stars.destroy();
    };
  }, []);
  return (
    <canvas
      id="space-ctx"
      width="1920"
      height="1080"
      style={{ width: "100%", height: "100%" }}
      ref={ref}
    ></canvas>
  );
}
