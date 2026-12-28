import gsap from "gsap";
import { displayBits } from "../slide1/display-bits";
import { getByteValues } from "../../../../../../../Binary/Byte/utils";
export const bytePossibleValues = (ref, slide, sound) => {
  const { cueSoundFx, fx } = sound;
  const transformedByte = ref.current.querySelector(".transformed-byte");
  const bitPulse = transformedByte.querySelector(".bit-pulse");
  bitPulse.remove();
  // remove bit pulse
  // clone transformed byte and hide it
  const clone = transformedByte.cloneNode(true);

  gsap.set(transformedByte, { opacity: 0 });
  clone.classList.add("byte-list");
  transformedByte.parentElement.append(clone);
  const bits = Array.from(clone.querySelectorAll(".bit-text"));
  const byteTitle = clone.querySelector(".byte-title span.byte");
  byteTitle.style.whiteSpace = "nowrap";
  const bytesByValue = getByteValues();

  const tl = gsap.timeline({
    onStart() {
      cueSoundFx(fx.binaryDecoder);
    },
  });

  let byteCount = 0;
  Array.from({ length: 256 }).forEach((_, pos) => {
    const byteArray = bytesByValue[pos];

    bits.forEach((bit, index) => {
      tl.add(updateBit(bit, byteArray, index, pos, byteCount, byteTitle));
    });
  });

  tl.timeScale(20);
  return tl;
};

const updateBit = (bit, byteArray, index, pos, byteCount, byteTitle) => {
  const tl = gsap.timeline();
  const duration = 5 * (1 / (pos === 0 ? 1 : pos));
  // fadeout current bit
  tl.to(bit, { y: "-=5%", opacity: 0.5, duration });
  tl.addLabel("fadeout");
  // change bit text
  tl.call(
    () => {
      bit.textContent = byteArray[index] === true ? 1 : 0;
      byteCount++;
      byteTitle.textContent = `Byte ${pos + 1}`;
    },
    [],
    "fadeout",
  );
  // fadein new bit
  tl.set(bit, { y: "+=10%" });
  tl.to(bit, { y: "-=5%", opacity: 1, duration });
  tl.timeScale(5);
  return tl;
};

// getByteValues = (
//   byte = Array(8).fill(false),
//   start = 0,
//   values = [[...byte]],
// ) => {
//   for (let i = start; i < byte.length; i++) {
//     byte[i] = true;
//     values.push([...byte]);
//     getByteValues(byte, i + 1, values);
//     byte[i] = false; // backtrack
//   }
//   return values;
// };
