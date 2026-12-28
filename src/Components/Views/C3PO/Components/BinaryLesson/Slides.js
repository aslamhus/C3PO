import React, { useMemo } from "react";

const renderSlides = (children, slide, resolveSlide) => {
  const slides = React.Children.toArray(children);
  console.log("slides", slide, { slideIndex: slide, slides });
  if (!slides[slide]) return null;
  return React.cloneElement(slides[slide], { resolveSlide, slide });
};

export default function Slides({ slide, children, resolveSlide }) {
  const CurrentSlide = useMemo(() => {
    return renderSlides(children, slide, resolveSlide);
  }, [slide]);

  return CurrentSlide;
}
