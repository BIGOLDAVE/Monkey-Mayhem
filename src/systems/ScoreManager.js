export default class ScoreManager {
  constructor() {
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('mm_highscore') || '0', 10);
  }

  add(points) {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('mm_highscore', this.highScore);
    }
  }

  reset() {
    this.score = 0;
  }
}
