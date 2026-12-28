import React from "react";

const phrase = "Decoded!";
export default function LevelUpTitle({}) {
  return (
    <h1 className="animate-flex" aria-label="Level Up">
      {phrase.split("").map((char, index) => {
        if (char == " ")
          return <React.Fragment key={`${char}-${index}`}> </React.Fragment>;
        return <span key={`${char}-${index}`}>{char}</span>;
      })}
    </h1>
  );
}
