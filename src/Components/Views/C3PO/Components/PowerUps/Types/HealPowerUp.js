import React from "react";
import PowerUp from "../PowerUp";
import src from "@images/power-ups/heal-power-up.png";

function HealPowerUp({ title = "Primary power couplet", onConsume, ...props }) {
  return (
    <PowerUp
      title="Primary power couplet"
      src={src}
      onConsume={onConsume}
      {...props}
    ></PowerUp>
  );
}
// Title helps describe the power ups received at level up
// We also need to use an explicit title to escape function name obfuscation
// in the webpack production build
HealPowerUp.title = "Primary Power Coupler";

export default HealPowerUp;
