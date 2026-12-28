import React, { useMemo } from "react";
import ByteWithBits from "../Components/ByteWithBits";
import { getByteDataFromMessage } from "../../../../../Binary/BinaryMessage/utils";
import MultiSlide from "./MultiSlide";
import { showEightBits } from "./animations/slide4/show-eight-bits";
import { bitsIntoByte } from "./animations/slide4/bits-into-byte";
import { displayBits } from "./animations/slide1/display-bits";
import { showBitTitle } from "./animations/slide1/show-bit-title";
import { showByteTitle } from "./animations/slide4/show-byte-title";
import { decodeByte } from "./animations/slide4/decode-byte";
import { jumble } from "./animations/slide4/jumble";
import { bytePossibleValues } from "./animations/slide4/byte-possible-values";
import { showFirstLetterByte } from "./animations/slide4/show-first-letter-byte";

const slideAnimations = [
  showEightBits,
  bitsIntoByte,
  showByteTitle,
  bytePossibleValues,

  showFirstLetterByte,
  decodeByte,
  jumble,

  // (...params) => {
  //   return displayBits(...params, ".char", "deal");
  // },
];

export default function Slide4({ player, slide, resolveSlide, ...props }) {
  const byteData = useMemo(() => {
    return getByteDataFromMessage(player.getName());
  }, [player]);

  return (
    <MultiSlide
      slide={slide}
      resolveSlide={resolveSlide}
      slideAnimations={slideAnimations}
    >
      <div className="eight-bits">
        <ByteWithBits byteData={[byteData[0]]} />
        {/* <ByteWithBits
          className="transformed-byte byte"
          hasByteClass={true}
          byteData={[byteData[0]]}
        /> */}
      </div>

      {/* <LettersBecomeWords message={player.getName()} /> */}
    </MultiSlide>
  );
}

const LettersBecomeWords = ({ message }) => {
  const chars = useMemo(() => message.split(""), []);

  return (
    <div className="letters-become-words">
      {chars.length &&
        chars.map((char, index) => {
          return <Char key={`${char}-${index}`} char={char} />;
        })}
    </div>
  );
};

const Char = ({ char }) => {
  return <span className="char">{char}</span>;
};
