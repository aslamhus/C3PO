import React, { useEffect } from "react";
import classNames from "classnames";

function PowerUp({
  className,
  src,
  onConsume,
  index,
  focusContext,
  disabled,
  type,
  ...props
}) {
  const powerUpClassNames = classNames("power-up", className);

  const handleClick = (event) => {
    if (onConsume instanceof Function) {
      onConsume(event, type);
    }
  };

  return (
    <div
      className={powerUpClassNames}
      onClick={handleClick}
      data-focus={index}
      data-focus-context={focusContext}
      tabIndex={-1}
      disabled={disabled}
      data-disabled={disabled}
      {...props}
    >
      <figure>
        <img src={src} />
      </figure>
    </div>
  );
}

PowerUp.title = "Generic Power Up";
export default PowerUp;
