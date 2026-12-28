import Game from "./Game";
import BinaryDecoder from "./games/BinaryDecoder";

const classes = {
  [BinaryDecoder.name]: BinaryDecoder,
};
class History {
  /** @type {Object.<string, Game>} */
  games;

  constructor(games) {
    this.games = games ?? {};
  }

  /**
   * @param {Game} game
   * @returns {Game|null}
   */
  getGame(game) {
    return this.games[game?.name] ?? null;
  }

  /**
   *
   * @param {Game} game
   */
  addGame(game) {
    this.games[game.getType()] = game;
  }

  static fromObject(data = {}) {
    if (!data.games) return new History();
    let games = Object.entries(data.games).reduce((acc, [name, data]) => {
      if (!data || !Object.keys(data).length) return acc;
      const GameClass = classes[data.__type];
      acc[name] = new GameClass(data);
      return acc;
    }, {});
    return new History(games);
  }
}

export default History;
