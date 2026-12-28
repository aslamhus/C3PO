import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import classNames from "classnames";

export default function Slide({
  slide,
  slideAnimation,
  resolveSlide,
  children,
  className,
  onMount,
  animateEntrance = true,
  animateExit = true,
}) {
  const [mounted, setMounted] = useState(false);
  const ref = useRef();
  const slideClassName = classNames("slide", `slide-${slide + 1}`, className);

  const startAnimation = async () => {
    if (onMount instanceof Function) {
      onMount(ref);
    }
    if (slideAnimation instanceof Function) {
      await Promise.resolve(slideAnimation(ref));
      resolveSlide();
    }
  };

  /**
   * Animate the first slide
   */
  useEffect(() => {
    if (!ref.current || mounted) return;
    setMounted(true);
    startAnimation();
  }, [ref.current, mounted]);

  // /**
  //  * Animate all subsequent slides
  //  */
  // useEffect(() => {
  //   if (!mounted) return;
  //   startAnimation();
  // }, [slide]);

  return (
    <AnimatePresence custom={{ animateEntrance, animateExit }}>
      <motion.div
        transition={{ duration: 0.5 }}
        variants={{
          initial({ animateEntrance }) {
            if (animateEntrance) return { opacity: 0 };
          },
          animate({ animateEntrance }) {
            if (animateEntrance) return { opacity: 1 };
          },
        }}
        ref={ref}
        className={slideClassName}
        data-slide={slide + 1}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
