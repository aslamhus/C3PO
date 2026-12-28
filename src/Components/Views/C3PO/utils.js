import { characterToBinaryDict } from "@components/ControlKeypad/binaryDict";
import Game from "../../GamePlayer/Game";

export const getOppositeCase = (char) => {
  const { lowercase, uppercase } = characterToBinaryDict;
  const char_lc = char.toLowerCase(),
    char_uc = char.toUpperCase();
  if (lowercase[char]) {
    return {
      char: char_uc,
      binary: uppercase[char_uc],
      caseType: "uppercase",
    };
  } else if (uppercase[char_uc]) {
    return {
      char: char_lc,
      binary: lowercase[char_lc],
      caseType: "lowercase",
    };
  }
  return false;
};

/**
 * Find char in message
 *
 * @param {string} char
 * @param {string} source
 * @returns {number}
 */
export const hasChar = (char, source) => {
  return source.indexOf(char) > -1;
};

/**
 *
 * @param {string} message
 * @param {Game} gameHistory
 */
export const getDecodedCharArrayForMessage = (message, gameHistory) => {
  if (!message) {
    throw new Error("Failed to get decoded char array, message was empty");
  }
  if (!gameHistory) {
    throw new Error("Failed to get decoded char array, gameHistory was empty");
  }
  const array = message.split("").map((char) => {
    /**
     * IMPORTANT NOTE:
     *
     * For now, we are only decoding messages with capital letters,
     * but at a certain point, we will use messages with both
     * capital and lowercase letters.
     */
    return gameHistory.getCharsDecoded()[char];
  });
  return array;
};

export const getEnergy = (current, previous) => {
  let energy = current;
  // for number values
  if (!isNaN(energy)) {
    if (energy > 1) energy = 1;
    if (energy < 0.01) energy = 0;
    return energy;
  }
  // for string values i.e. +=10 -=5 etc.
  const [, increment, decrement, value] = energy.match(
    /(\+=)?(-=)?([0-9]*?\.[0-9]*)/,
  );
  if (increment) {
    energy = parseFloat(previous) + parseFloat(current);
  } else if (decrement) {
    energy = parseFloat(previous) - parseFloat(current);
  }
  // limit energy to 0 and 1

  if (energy > 1) {
    energy = 1;
  } else if (energy < 0.01) {
    energy = 0;
  }
  return energy;
};
