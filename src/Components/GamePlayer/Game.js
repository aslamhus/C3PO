import Score from "./Score";

class Game {
  /** @type {string} */
  name;

  /** @type {Score} */
  score;

  /** @type {string} */
  __type;

  constructor(name, score) {
    this.name = name;
    this.score = new Score(score);
    this.__type = this.constructor.name;
  }

  /**
   * @returns {Score}
   */
  getScore() {
    return this.score;
  }

  getType() {
    return this.__type;
  }

  getLevel() {
    return this.score.level;
  }

  getPoints() {
    return this.score.points;
  }

  setLevel(level) {
    this.score.level = level;
  }

  setPoints(points) {
    this.score.points = points;
  }
}

export default Game;
