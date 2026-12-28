import { allBinaryEntries } from "../../ControlKeypad/binaryDict";
import Game from "../Game";
class BinaryDecoder extends Game {
  /** @type {Object<string,string>} */
  charsDecoded;

  constructor(data) {
    super("Binary Decoder", data?.score);
    this.played = data?.played ?? false;
    this.storyComplete = data?.storyComplete ?? false;
    this.skipInstructions = data?.skipInstructions ?? false;
    this.incorrectGuesses = data?.incorrectGuesses ?? 0;
    this.charsDecodedCount = data?.charsDecodedCount ?? 0;
    this.wordsDecodedCount = data?.wordsDecodedCount ?? 0;
    this.fastestTime = data?.fastestTime ?? 0;
    this.wordsDecoded = data?.wordsDecoded ?? [];
    this.charsDecoded = data?.charsDecoded ?? this.initCharsDecoded();
    this.messagesDecoded = data?.messagesDecoded ?? [];
    this.longestStreak = data?.longestStreak ?? 0;
    this.streak = data?.streak ?? 0;
  }

  initCharsDecoded() {
    return allBinaryEntries.reduce((acc, entry) => {
      const [char, binary] = entry;
      acc[char] = false;
      return acc;
    }, {});
  }

  setSkipInstructions(value) {
    this.skipInstructions = value;
  }

  setPlayed(value) {
    this.played = value;
  }

  setStoryComplete(value) {
    this.storyComplete = value;
  }

  setIncorrectGuesses(value) {
    this.incorrectGuesses = value;
  }

  setWordsDecodedCount(value) {
    this.wordsDecodedCount = value;
  }

  setWordsDecoded(value) {
    this.wordsDecoded = value;
  }

  pushWordsDecoded(value) {
    this.wordsDecoded.push(value);
  }

  setCharsDecodedCount(value) {
    this.charsDecodedCount = value;
  }

  setCharsDecoded(value) {
    this.charsDecoded = value;
  }

  setMessagesDecoded(value) {
    this.messagesDecoded = value;
  }

  setStreak(value) {
    this.streak = value;
  }

  setLongestStreak(value) {
    this.longestStreak = value;
  }

  pushMessageDecoded(value) {
    this.messagesDecoded.push(value);
  }

  pushDecodedChar(char) {
    this.charsDecoded[char] = true;
  }

  setFastestTime(value) {
    this.fastestTime = value;
  }

  getPlayed() {
    return this.played;
  }

  getIncorrectGuesses() {
    return this.incorrectGuesses;
  }

  getCharsDecodedCount() {
    return this.charsDecodedCount;
  }

  getWordsDecodedCount() {
    return this.wordsDecodedCount;
  }

  getMessagesDecoded() {
    return this.messagesDecoded;
  }

  getStreak() {
    return this.streak;
  }

  getLongestStreak() {
    return this.longestStreak;
  }

  getWordsDecoded() {
    return this.wordsDecoded;
  }

  getFastestTime() {
    return this.fastestTime;
  }
  getCharsDecoded() {
    return this.charsDecoded;
  }

  getCharsDecodedArray() {
    return Object.entries(this.charsDecoded).reduce((acc, [char, decoded]) => {
      if (decoded) {
        acc.push(char);
      }
      return acc;
    }, []);
  }

  getCharsRemaining() {
    return Object.entries(this.charsDecoded)
      .filter(([char, decoded]) => !decoded)
      .map(([char]) => char);
  }

  getMessagesDecoded() {
    return this.messagesDecoded;
  }
}

export default BinaryDecoder;
