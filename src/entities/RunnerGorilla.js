import Gorilla from './Gorilla.js';

export default class RunnerGorilla extends Gorilla {
  constructor(scene, x, y) {
    super(scene, x, y);
    this.setTexture('runner_gorilla');
    this.body.setSize(20, 20);
    this.speed = 120; // 2× gorilla speed
    this.hp = 1;
  }
}
