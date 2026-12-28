import React, { useMemo } from "react";
import xs from "@images/R2D2-tiny-color.png";
import md from "@images/R2D2-color.png";
import "./r2d2.scss";
import classNames from "classnames";

const srcSet = {
  xs,
  md,
};

export default React.forwardRef(function R2D2(
  { size = "xs", isBeeping = false },
  ref,
) {
  const r2ClassName = classNames("R2D2", {
    "is-beeping": isBeeping,
  });
  const src = useMemo(() => {
    return srcSet[size];
  }, [size]);

  return (
    <div ref={ref} className={r2ClassName}>
      <img src={src} alt="R2D2" />
      <div className="indicator"></div>
    </div>
  );
});
