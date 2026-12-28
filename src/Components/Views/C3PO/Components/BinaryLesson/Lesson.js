import React, { useMemo } from "react";
import Byte from "../../../../Binary/Byte/Byte";
import {
  binaryToCharacter,
  characterToBinaryDict,
} from "../../../../ControlKeypad/binaryDict";
import Slide from "./Slide";
import { wait } from "../../../../../utils/global-game-actions";
import Slides from "./Slides";
import Slide1 from "./Slides/Slide1";
import "./binary-lesson.scss";
import Slide4 from "./Slides/Slide4";

const Lesson = ({
  slide,
  onSlideIn,
  resolveSlide,
  previous,
  next,
  message,
  player,
}) => {
  const { binaryCode, char } = useMemo(() => {
    return {
      binaryCode: characterToBinaryDict.uppercase.E,
      char: binaryToCharacter[binaryCode],
    };
  });

  return (
    <div className="binary-lesson binary-message">
      <div className="binary-message-scroll-container">
        {/* <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          Slide # {slide}
        </div> */}

        {/* <Slide4 player={player} slide={slide} resolveSlide={resolveSlide} /> */}
        {/* For the first slides, use a multi slide with 4 animations*/}
        {slide < 4 && (
          <Slide1 message={message} slide={slide} resolveSlide={resolveSlide} />
        )}
        {slide >= 4 && (
          <Slide4
            player={player}
            slide={slide - 4}
            resolveSlide={resolveSlide}
          />
        )}
      </div>
    </div>
  );
};

export default Lesson;
