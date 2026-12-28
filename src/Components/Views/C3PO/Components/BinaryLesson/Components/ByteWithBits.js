import React, { useMemo } from "react";
import classNames from "classnames";

const ByteWithBits = ({
  byteData,
  className,
  hasByteClass = false,
  noContainer = false,
}) => {
  const byteClassName = classNames("byte", className);

  return (
    <>
      {byteData?.length &&
        byteData.map((data, index) => {
          return (
            <React.Fragment key={`binary-message-${data.uniqid}`}>
              {!noContainer ? (
                <div
                  className={byteClassName}
                  data-byte={data.binary}
                  data-char={data.char}
                >
                  <Bits data={data} hasByteClass={hasByteClass} />
                </div>
              ) : (
                <Bits data={data} hasByteClass={hasByteClass} />
              )}
            </React.Fragment>
          );
        })}
    </>
  );
};

const Bits = ({ data, hasByteClass }) => {
  const bits = useMemo(() => {
    return data.binary.split("");
  }, [data?.binary]);
  return (
    <>
      {bits.map((bit, index) => {
        return (
          <BitContainer
            char={data.char}
            bit={bit}
            key={`${bit}-${index}`}
            hasByteClass={hasByteClass}
          />
        );
      })}
    </>
  );
};

const BitContainer = ({ bit, hasByteClass }) => {
  const bitClassName = classNames("bit-text", {
    // bit: !hasByteClass,
    ["byte-bits"]: !hasByteClass,
    byte: hasByteClass,
  });
  return (
    <div className="bit bit-container" data-bit={bit}>
      <span className={bitClassName}>{bit}</span>
    </div>
  );
};

export default ByteWithBits;
