import { getUniqid } from "../../../utils/global-game-actions";
import { charToBinary } from "../../ControlKeypad/binaryDict";
import gsap from "gsap";
export const getBinaryCodeFromImageURL = (url) => {
  const prefix = "binary-message_0000s_";
  const regex = new RegExp(`${prefix}[^-]*-(.*)\.png`);
  return url.match(regex)[1];
};

export const getByteDataFromMessage = (message, decoded = []) => {
  let data = [];
  for (let i = 0; i < message.length; i++) {
    const char = message[i];
    data.push({
      char,
      decoded: decoded[i] ?? false,
      binary: charToBinary[char],
      guess: null,
      animationDelay: 0,
      wordFound: false,
      uniqid: getUniqid(),
    });
  }
  return data;
};

export const connectFullWords = (bits) => {
  const newBits = [];
  bits.forEach((bit, index) => {
    // if we are at a space or punctuation mark, go backward until
    // you hit another space or the first character of the sentence.

    if (
      bit.char == " " ||
      bit.char == "." ||
      bit.char == "!" ||
      bit.char == "," ||
      index == bits.length - 1
    ) {
      // if the last character is not decoded, skip
      if (index == bits.length - 1 && !bit.decoded) {
        newBits.push(bit);
        return;
      }
      let prev = index - 1;
      let decoded = false;
      // if the previous character is a word that was previously found,
      // skip and push the punctuation + word to the newbits
      if (bits[prev].wordFound) {
        newBits[newBits.length - 1].wordAlreadyFound = true;
        newBits.push(bit);
        return;
      }

      while (prev > -1 && bits[prev].char != " ") {
        decoded = bits[prev].decoded;
        if (!decoded) {
          break;
        }
        prev--;
      }

      if (decoded) {
        let decodedWord = bits.slice(prev + 1, index);
        if (index == bits.length - 1) {
          decodedWord = [...decodedWord, bits[index]];
        }
        const fullWord = decodedWord.map((d) => d.char).join("");

        // remove all the letters of the decoded word from newBits
        if (index == bits.length - 1) {
          // Note: for the last word remove 1 less character
          newBits.splice((decodedWord.length - 1) * -1);
        } else {
          newBits.splice(decodedWord.length * -1);
        }

        const newWord = {
          ...decodedWord[0],
          wordFound: true,
          char: fullWord,
          decoded: true,
        };

        // push the word
        newBits.push(newWord);
        if (index == bits.length - 1) {
          // do not push the last letter if we found a word
          return;
        }
      }
    }
    // push the space or other character
    newBits.push(bit);
  });
  return newBits;
};

export const createWordFoundTimeline = (el, duration = 1) => {
  const parentCS = getComputedStyle(el.parentElement);
  const endColor = parentCS.color;
  const endBg = parentCS.backgroundColor;

  const tl = gsap.timeline({
    defaults: { ease: "power1.inOut" },
    onComplete: () => gsap.set(el, { clearProps: "all" }), // optional: hand control back to CSS
  });
  tl.to(el, { opacity: 1, duration });

  // 0%
  // tl.set(
  //   el,
  //   {
  //     color: "black",
  //     scale: 1,
  //     textShadow: "0px 0px 5px red",
  //     border: "2px solid",
  //     borderImageSlice: 1,
  //     borderImageSource: "linear-gradient(to left, #743ad5, #d53a9d)",
  //     backgroundColor: "yellow",
  //     backgroundSize: "0%",
  //   },
  //   0,
  // )

  //   // 0% -> 50%
  //   .to(
  //     el,
  //     {
  //       scaleX: 1.1,
  //       scaleY: 0.9,
  //       backgroundSize: "50%",
  //       borderWidth: 2,
  //       borderImageSlice: 2,
  //       duration: duration * 0.5,
  //     },
  //     0,
  //   )

  //   // 50% -> 100%
  //   .to(
  //     el,
  //     {
  //       scaleX: 1,
  //       scaleY: 1,
  //       backgroundColor: endBg,
  //       color: endColor,
  //       textShadow: "0px 0px 0px rgba(255,0,0,0)",
  //       borderWidth: 5,
  //       borderRadius: 20,
  //       borderImageSlice: 1,
  //       duration: duration * 0.5,
  //     },
  //     duration * 0.5,
  //   )

  //   .set(
  //     el,
  //     {
  //       borderImageSource: "linear-gradient(to left, orange, #743ad5)",
  //     },
  //     duration * 0.75,
  //   );

  return tl;
};
