import highlightKey from "./highlight-key";

export default function guessDemoLetter({ firstLetterOfName, control }) {
  return new Promise((resolve) => {
    // TODO: If first letter is not part of current char set, switch to that char set
    // then switch back
    // disable all keys except for the first letter of player name
    control.disableKeys(control.getKeys());
    control.disableKeypad(false);
    control.enableKeys([firstLetterOfName]);
    let highlightAnimation = highlightKey(firstLetterOfName, { control });

    // save the original press char callback
    const previousPressChar = control.state.onPressChar;
    control.setKeypadPressChar((char, binary, event) => {
      event.preventDefault();
      event.stopPropagation();
      control.disableKeys([char]);
      // cleanup and resolve
      control.disableKeypad(true);
      control.setKeypadPressChar(previousPressChar);
      highlightAnimation.stop();
      resolve();
    });
  });
}
