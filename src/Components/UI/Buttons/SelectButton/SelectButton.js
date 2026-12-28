import React from "react";
import { fx } from "../../../hooks/useGameSound";
import GameButton from "../GameButton";
import "./select-button.scss";
import classNames from "classnames";

const SelectButton = React.forwardRef((props, ref) => {
  const selectButtonClassName = classNames("select-button", props.className);
  return (
    <GameButton
      {...props}
      className={selectButtonClassName}
      sound={fx.select}
      ref={ref}
    />
  );
});

export default SelectButton;
