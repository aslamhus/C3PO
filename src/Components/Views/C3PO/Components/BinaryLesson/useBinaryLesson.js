import React, { useContext, useRef, useMemo } from "react";
import { C3PO_VIEW_SCREENS } from "../../hooks/useC3PO";
import useSlide from "./useSlide";
import Lesson from "./Lesson";

export default function useBinaryLesson({
  currentViewScreen,
  setCurrentViewScreen,
  toggleControls,
  message,
  player,
}) {
  const { start, next, resolveSlide, slide, previous } = useSlide();

  const show = async () => {
    setCurrentViewScreen(C3PO_VIEW_SCREENS.LESSON);
    await toggleControls(true);
  };

  const LessonView = useMemo(() => {
    return (
      currentViewScreen == C3PO_VIEW_SCREENS.LESSON && (
        <Lesson
          message={message}
          slide={slide}
          resolveSlide={resolveSlide}
          previous={previous}
          next={next}
          player={player}
        />
      )
    );
  }, [slide, player, message, currentViewScreen]);

  return { start, next, show, LessonView };
}
