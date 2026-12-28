import gsap from "gsap";

export default function highlightKey(key, { control }) {
  const enabledKey = control
    .getGameControl()
    .querySelector(`.control-keypad-char[data-char='${key}']`);
  enabledKey.classList.add("highlight");
  const stop = () => {
    enabledKey.classList.remove("highlight");
  };
  return {
    stop,
  };
}
