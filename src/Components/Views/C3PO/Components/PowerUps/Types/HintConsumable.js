import React from "react";
import PowerUp from "../PowerUp";
import src from "@images/power-ups/hint.png";

function HintConsumable({ onConsume, ...props }) {
  return (
    <PowerUp title="Hint" src={src} onConsume={onConsume} {...props}></PowerUp>
  );
}
// Title helps describe the power ups received at level up
// We also need to use an explicit title to escape function name obfuscation
// in the webpack production build
HintConsumable.title = "Hint";

export default HintConsumable;
