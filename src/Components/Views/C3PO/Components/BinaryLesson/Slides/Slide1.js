import React, { useMemo } from "react";
import MultiSlide from "./MultiSlide";
import { getByteDataFromMessage } from "../../../../../Binary/BinaryMessage/utils";
import ByteWithBits from "../Components/ByteWithBits";
import { displayBits } from "./animations/slide1/display-bits";
import { findZeroAndOne } from "./animations/slide1/find-zero-and-one";
import { showBitTitle } from "./animations/slide1/show-bit-title";

const slideAnimations = [
  findZeroAndOne,
  (...params) => showBitTitle(...params, 0), // show title for 0
  (...params) => showBitTitle(...params, 1), // tshow title for 1
];

export default function Slide1({
  message,
  resolveSlide,
  slide,

  ...props
}) {
  const byteData = useMemo(() => {
    if (!message) return [];
    return getByteDataFromMessage(message);
  }, [message]);
  return (
    <MultiSlide
      resolveSlide={resolveSlide}
      slide={slide}
      slideAnimations={slideAnimations}
      animateEntrance={false}
      animateExit={false}
    >
      <ByteWithBits byteData={byteData} />
    </MultiSlide>
  );
}
