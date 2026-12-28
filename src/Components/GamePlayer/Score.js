class Score {
  constructor(score) {
    this.points = score?.points ?? 0;
    this.level = score?.level ?? 1;
  }

  setPoints(value) {
    this.points = value;
  }

  setLevel(value) {
    this.level = value;
  }
}

export default Score;
