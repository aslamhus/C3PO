import React, { useState } from "react";
import SelectButton from "../../UI/Buttons/SelectButton";
import "./char.scss";

const Char = ({
  onClick,
  index,
  char,
  binary,
  disabled = false,
  focusContext,
  onBlur,
}) => {
  const [selected, setSelected] = useState(false);

  const handleClick = (event) => {
    if (onClick instanceof Function) {
      onClick(char, binary, event);
    }
    setSelected(true);
  };
  return (
    <SelectButton
      onClick={handleClick}
      key={binary}
      className="control-keypad-char"
      disabled={disabled}
      data-char={char}
      data-focus={index}
      data-focus-context={focusContext}
      onBlur={onBlur}
    >
      {char == " " ? "space" : char}
      {/* <h4 className="byte">{binary}</h4> */}
    </SelectButton>
  );
};

export default Char;
