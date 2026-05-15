const WEAPON_DEFS = {
  pistol:   { name: 'Pistol',          ammo: Infinity, cooldown: 300,  spread: 1, speed: 420, damage: 1 },
  shotgun:  { name: 'Shotgun',         ammo: 15,       cooldown: 600,  spread: 3, speed: 380, damage: 1 },
  uzi:      { name: 'Uzi',             ammo: 60,       cooldown: 80,   spread: 1, speed: 450, damage: 1 },
  rocket:   { name: 'Rocket Launcher', ammo: 5,        cooldown: 800,  spread: 1, speed: 300, damage: 5 },
  grenades: { name: 'Grenades',        ammo: 8,        cooldown: 1000, spread: 1, speed: 260, damage: 4 },
  railgun:  { name: 'Railgun',         ammo: 10,       cooldown: 1200, spread: 1, speed: 600, damage: 3 },
};

const BULLET_LIFESPAN = 1400; // ms
const POOL_SIZE = 60;

export default class WeaponSystem {
  constructor(scene) {
    this.scene = scene;
    this.current = 'pistol';
    this.unlocked = ['pistol'];
    this._lastFired = 0;

    // Per-instance ammo copy
    this._ammo = {};
    for (const [k, d] of Object.entries(WEAPON_DEFS)) {
      this._ammo[k] = d.ammo;
    }

    // Pre-allocate bullet pool as plain arcade images
    this.bullets = scene.physics.add.group();
    for (let i = 0; i < POOL_SIZE; i++) {
      const b = scene.physics.add.image(-200, -200, 'bullet');
      b.setDepth(4);
      b.setActive(false).setVisible(false);
      b.body.setEnable(false);
      b._life = 0;
      b.damage = 1;
      this.bullets.add(b);
    }
  }

  unlock(weaponKey) {
    if (!this.unlocked.includes(weaponKey) && WEAPON_DEFS[weaponKey]) {
      this.unlocked.push(weaponKey);
      return true;
    }
    return false;
  }

  switchTo(slotIndex) {
    const key = this.unlocked[slotIndex];
    if (key) this.current = key;
  }

  switchToKey(key) {
    if (this.unlocked.includes(key)) this.current = key;
  }

  fire(fromX, fromY, dirX, dirY, now) {
    const def = WEAPON_DEFS[this.current];
    if (now - this._lastFired < def.cooldown) return;

    if (def.ammo !== Infinity) {
      if (this._ammo[this.current] <= 0) {
        this.current = 'pistol';
        return;
      }
      this._ammo[this.current] -= 1;
    }

    this._lastFired = now;

    const angles = this._spreadAngles(dirX, dirY, def.spread);
    for (const [dx, dy] of angles) {
      this._spawnBullet(fromX, fromY, dx, dy, def.speed, def.damage);
    }
  }

  _spawnBullet(x, y, dx, dy, speed, damage) {
    // Find an inactive bullet in the pool
    const b = this.bullets.getFirstDead(false);
    if (!b) return;

    b.setPosition(x, y);
    b.setActive(true).setVisible(true);
    b.body.reset(x, y);
    b.body.setEnable(true);
    b.setVelocity(dx * speed, dy * speed);
    b._life = BULLET_LIFESPAN;
    b.damage = damage;
  }

  _killBullet(b) {
    b.setActive(false).setVisible(false);
    b.setVelocity(0, 0);
    b.body.setEnable(false);
    b.setPosition(-200, -200);
  }

  // Call this every frame from GameScene.update()
  update(delta) {
    this.bullets.getChildren().forEach(b => {
      if (!b.active) return;
      b._life -= delta;
      if (b._life <= 0) this._killBullet(b);
    });
  }

  killBullet(b) {
    this._killBullet(b);
  }

  _spreadAngles(dirX, dirY, count) {
    if (count === 1) return [[dirX, dirY]];
    const base = Math.atan2(dirY, dirX);
    const gap = 0.28;
    const half = Math.floor(count / 2);
    const out = [];
    for (let i = -half; i <= half; i++) {
      const a = base + i * gap;
      out.push([Math.cos(a), Math.sin(a)]);
    }
    return out;
  }

  getAmmo() {
    const a = this._ammo[this.current];
    return a === Infinity ? '∞' : a;
  }

  getCurrentName() { return WEAPON_DEFS[this.current]?.name ?? this.current; }
  getDefs()        { return WEAPON_DEFS; }
}
