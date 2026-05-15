import Phaser from 'phaser';

export default class Gorilla extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'gorilla');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(4);
    this.body.setSize(28, 28);
    this.hp = 1;
    this.speed = 60;
    this._path = [];
    this._pathTimer = 0;
    this._pathInterval = 500;
    this._stepIndex = 0;
    this.alive = true;
  }

  update(time, delta) {
    // Pathfinding movement handled by WaveManager via EasyStar
  }

  moveAlongPath(path) {
    this._path = path || [];
    this._stepIndex = 0;
  }

  getNextStep() {
    if (this._path.length > 1) {
      return this._path[1]; // next tile after current
    }
    return null;
  }

  takeDamage(amount = 1) {
    this.hp -= amount;
    return this.hp <= 0;
  }

  die() {
    this.alive = false;
    this.disableBody(true, true); // disables physics, deactivates, hides — no orphaned body at (0,0)
  }
}
