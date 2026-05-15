import Phaser from 'phaser';

const SPEED = 160;

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'chimp');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(5);
    this.setCollideWorldBounds(true);
    this.body.setSize(20, 20);

    this.hp = 3;
    // Direction the player is facing (for shooting): default right
    this.facing = { x: 1, y: 0 };

    this._cursors = scene.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
  }

  update() {
    const keys = this._cursors;
    let vx = 0;
    let vy = 0;

    if (keys.left.isDown)  vx -= 1;
    if (keys.right.isDown) vx += 1;
    if (keys.up.isDown)    vy -= 1;
    if (keys.down.isDown)  vy += 1;

    // Normalize diagonal
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.setVelocity(vx * SPEED, vy * SPEED);

    // Update facing direction only when moving
    if (vx !== 0 || vy !== 0) {
      this.facing = { x: vx < 0 ? -1 : vx > 0 ? 1 : 0, y: vy < 0 ? -1 : vy > 0 ? 1 : 0 };
      // Flip sprite for left/right facing
      if (vx < 0) this.setFlipX(true);
      else if (vx > 0) this.setFlipX(false);
    }
  }

  takeDamage() {
    this.hp -= 1;
    // Brief invincibility flash
    this.scene.tweens.add({
      targets: this,
      alpha: 0.2,
      duration: 80,
      yoyo: true,
      repeat: 3,
    });
    return this.hp <= 0;
  }
}
