import Phaser from 'phaser';

export default class Orangutan extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'orangutan');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(4);
    this.setScale(1); // texture is already 64x64
    this.body.setSize(58, 58);
    this.hp = 20;
    this.maxHp = 20;
    this.speed = 45;
    this.chargeSpeed = 180;
    this.alive = true;
    this._charging = false;
    this._chargeCooldown = 0;

    // HP bar graphics
    this._hpBar = scene.add.graphics().setDepth(10);
    this._updateHpBar();
  }

  _updateHpBar() {
    const bar = this._hpBar;
    bar.clear();
    const bx = this.x - 36;
    const by = this.y - 50;
    // background
    bar.fillStyle(0x330000);
    bar.fillRect(bx, by, 72, 8);
    // fill
    const pct = this.hp / this.maxHp;
    bar.fillStyle(pct > 0.5 ? 0x00cc00 : pct > 0.25 ? 0xffaa00 : 0xff2200);
    bar.fillRect(bx, by, 72 * pct, 8);
  }

  update(time, delta, playerX, playerY) {
    if (!this.alive) return;
    this._updateHpBar();

    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Charge attack when within range and not on cooldown
    if (dist < 220 && this._chargeCooldown <= 0) {
      this._charging = true;
      this._chargeCooldown = 2000;
    }
    if (this._chargeCooldown > 0) this._chargeCooldown -= delta;
    if (this._chargeCooldown <= 1500) this._charging = false;

    const spd = this._charging ? this.chargeSpeed : this.speed;
    if (dist > 4) {
      this.setVelocity((dx / dist) * spd, (dy / dist) * spd);
    } else {
      this.setVelocity(0, 0);
    }
  }

  takeDamage(amount = 1) {
    this.hp -= amount;
    this._updateHpBar();
    return this.hp <= 0;
  }

  die() {
    this.alive = false;
    this._hpBar.destroy();
    this.disableBody(true, true);
  }
}
