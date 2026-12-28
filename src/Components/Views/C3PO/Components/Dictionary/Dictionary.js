import React, { useMemo } from "react";
import {
  characterToBinaryDict,
  allBinaryEntries,
} from "../../../../ControlKeypad/binaryDict";
import "./dictionary.scss";
import BinaryDecoder from "../../../../GamePlayer/games/BinaryDecoder";
export default function Dictionary({ player, hidden }) {
  /**
   * @type {BinaryDecoder} gameHistory
   */
  const gameHistory = player.getHistory(BinaryDecoder);

  return (
    <div className="dictionary" hidden={hidden}>
      <div className="dict-title-container">
        <h3>Dictionary</h3>
        <div className="dict-stats">
          <div>Letters Decoded: {gameHistory.getCharsDecodedCount()}</div>
          <div>Words Decoded: {gameHistory.getWordsDecodedCount()}</div>
        </div>
      </div>

      <div className="dictionary-entries">
        <ul>
          {allBinaryEntries.map(([char, binary]) => {
            let found = gameHistory.getCharsDecoded()[char];

            // console.log(char, {
            //   found,
            // });

            return (
              <li key={binary} className="dict-entry" data-found={found}>
                <div>
                  <span className="dict-entry-binary">{binary}</span>
                  <span className="dict-entry-separator">-</span>
                  <span className="dict-entry-char">{found ? char : "?"}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
