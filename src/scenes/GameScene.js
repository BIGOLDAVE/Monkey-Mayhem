import Phaser from 'phaser';
import EasyStar from 'easystarjs';
import Player from '../entities/Player.js';
import Gorilla from '../entities/Gorilla.js';
import MapBuilder from '../maps/MapBuilder.js';
import WaveManager from '../systems/WaveManager.js';
import MultiplierSystem from '../systems/MultiplierSystem.js';
import ScoreManager from '../systems/ScoreManager.js';
import WeaponSystem from '../weapons/WeaponSystem.js';
import HUD from '../ui/HUD.js';
import { ROOMS, TILE_SIZE, COLS, ROWS } from '../maps/rooms.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this._roomKey = data?.room ?? 'canopy';
  }

  create() {
    // --- Map ---
    this._mapBuilder = new MapBuilder(this);
    const { walls, pillars } = this._mapBuilder.build(ROOMS[this._roomKey]);
    this._walls   = walls;
    this._pillars = pillars;

    const W = this._mapBuilder.getWorldWidth();
    const H = this._mapBuilder.getWorldHeight();
    this.physics.world.setBounds(0, 0, W, H);

    // --- Player ---
    this._player = new Player(this, W / 2, H / 2);

    // --- Camera ---
    this.cameras.main.setBounds(0, 0, W, H);
    this.cameras.main.startFollow(this._player, true, 0.1, 0.1);
    this.cameras.main.setDeadzone(80, 60);

    // --- Systems ---
    this._score   = new ScoreManager();
    this._multi   = new MultiplierSystem();
    this._weapons = new WeaponSystem(this);
    this._hud     = new HUD(this);

    // Phase 2: pre-unlock for testing
    this._weapons.unlock('shotgun');
    this._weapons.unlock('uzi');

    // --- Enemy group (ONE group for every gorilla) ---
    // All colliders and overlaps are registered against this group ONCE in create().
    // New gorillas added later via group.add() are automatically included.
    this._enemyGroup = this.physics.add.group();
    this._enemies    = [];

    // --- Colliders (set up once, apply to all current+future group members) ---
    this.physics.add.collider(this._player,       this._walls);
    this.physics.add.collider(this._player,       this._pillars);
    this.physics.add.collider(this._enemyGroup,   this._walls);
    this.physics.add.collider(this._enemyGroup,   this._pillars);

    this.physics.add.collider(this._weapons.bullets, this._walls, (bullet) => {
      if (bullet.active) this._weapons.killBullet(bullet);
    });
    this.physics.add.collider(this._weapons.bullets, this._pillars, (bullet) => {
      if (bullet.active) this._weapons.killBullet(bullet);
    });

    // ONE overlap for ALL enemies vs bullets
    this.physics.add.overlap(
      this._weapons.bullets,
      this._enemyGroup,
      (bullet, enemy) => {
        if (!bullet.active || !enemy.active) return;
        this._weapons.killBullet(bullet);
        if (enemy.takeDamage(bullet.damage)) {
          this._killEnemy(enemy);
        }
      }
    );

    // ONE overlap for player vs ALL enemies
    this.physics.add.overlap(
      this._player,
      this._enemyGroup,
      (_player, enemy) => {
        if (!enemy.active) return;
        this._hitPlayer(enemy);
      }
    );

    // --- Wave Manager ---
    this._waveManager = new WaveManager(this, this._mapBuilder);
    this._waveManager.onWaveStart = (n) => this._spawnWave(n);
    this._waveManager.onAllDead   = () => this._hud.flash(`Wave ${this._waveManager.wave} cleared!`);

    // --- EasyStar ---
    this._easystar = new EasyStar.js();
    this._buildPathGrid();

    // --- Input ---
    this._spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.on('pointerdown', () => this._tryFire());
    this._key1 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this._key2 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this._key3 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);

    // --- Pathfinding timer ---
    this._pathTimer    = 0;
    this._pathInterval = 500;

    // --- Kick off wave 1 ---
    this.time.delayedCall(800, () => this._waveManager.startNextWave());
  }

  _buildPathGrid() {
    const grid = ROOMS[this._roomKey].map(row => row.map(t => (t === 0 ? 0 : 1)));
    this._easystar.setGrid(grid);
    this._easystar.setAcceptableTiles([0]);
    this._easystar.enableDiagonals();
    this._easystar.disableCornerCutting();
  }

  _spawnWave(waveNum) {
    this._hud.flash(`WAVE ${waveNum}`, 2000);
    const count     = this._waveManager.gorillasForWave(waveNum);
    const positions = this._waveManager.getSpawnPositions(count);

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i];
      this.time.delayedCall(i * 300, () => {
        const g = new Gorilla(this, pos.x, pos.y);
        this._enemyGroup.add(g);   // group colliders + overlaps apply automatically
        this._enemies.push(g);
        this._waveManager.registerEnemy();
      });
    }
  }

  _killEnemy(enemy) {
    if (!enemy.alive) return;     // guard: overlap can fire twice in one step
    enemy.die();
    this._enemyGroup.remove(enemy, false, false);
    this._enemies = this._enemies.filter(e => e !== enemy);
    this._waveManager.onEnemyDied();
    this._score.add(100 * this._multi.value);
    this._multi.onKill();
  }

  _hitPlayer(enemy) {
    if (enemy._damageCooldown > 0) return;
    enemy._damageCooldown = 1500;
    const dead = this._player.takeDamage();
    if (dead) {
      this._hud.destroy();
      this.scene.start('GameOverScene', {
        score:     this._score.score,
        highScore: this._score.highScore,
        wave:      this._waveManager.wave,
      });
    }
  }

  _tryFire() {
    const { x, y } = this._player.facing;
    if (x === 0 && y === 0) return;
    const len = Math.sqrt(x * x + y * y);
    this._weapons.fire(this._player.x, this._player.y, x / len, y / len, this.time.now);
  }

  update(time, delta) {
    if (!this._player.active) return;

    this._player.update();
    if (this._spaceKey.isDown) this._tryFire();

    if (Phaser.Input.Keyboard.JustDown(this._key1)) this._weapons.switchTo(0);
    if (Phaser.Input.Keyboard.JustDown(this._key2)) this._weapons.switchTo(1);
    if (Phaser.Input.Keyboard.JustDown(this._key3)) this._weapons.switchTo(2);

    this._weapons.update(delta);
    this._multi.update(delta);
    this._waveManager.update(delta);

    // Damage cooldown tick
    for (const enemy of this._enemies) {
      if (enemy.active && enemy._damageCooldown > 0) {
        enemy._damageCooldown -= delta;
      }
    }

    // Pathfinding — queue ALL requests, then call calculate() ONCE
    this._pathTimer += delta;
    if (this._pathTimer >= this._pathInterval) {
      this._pathTimer = 0;

      const px = this._player.x;
      const py = this._player.y;
      const pc = Math.floor(px / TILE_SIZE);
      const pr = Math.floor(py / TILE_SIZE);

      for (const enemy of this._enemies) {
        if (!enemy.active) continue;

        const ec = Math.floor(enemy.x / TILE_SIZE);
        const er = Math.floor(enemy.y / TILE_SIZE);

        // Skip if tile coords are out of grid bounds (prevents EasyStar throw)
        if (ec < 0 || ec >= COLS || er < 0 || er >= ROWS) continue;

        this._easystar.findPath(ec, er, pc, pr, (path) => {
          if (!enemy.active) return;
          if (path && path.length > 1) {
            const next = path[1];
            const tx   = next.x * TILE_SIZE + TILE_SIZE / 2;
            const ty   = next.y * TILE_SIZE + TILE_SIZE / 2;
            const dx   = tx - enemy.x;
            const dy   = ty - enemy.y;
            const d    = Math.sqrt(dx * dx + dy * dy);
            if (d > 2) enemy.setVelocity((dx / d) * enemy.speed, (dy / d) * enemy.speed);
          } else {
            // Direct-move fallback if no path found
            const dx = px - enemy.x;
            const dy = py - enemy.y;
            const d  = Math.sqrt(dx * dx + dy * dy);
            if (d > 4) enemy.setVelocity((dx / d) * enemy.speed, (dy / d) * enemy.speed);
          }
        });
      }

      this._easystar.calculate(); // ONE call processes every queued request
    }

    // HUD
    this._hud.update({
      score:      this._score.score,
      wave:       this._waveManager.wave,
      hp:         this._player.hp,
      maxHp:      3,
      multiplier: this._multi.value,
      weaponName: this._weapons.getCurrentName(),
      ammo:       this._weapons.getAmmo(),
    });
  }
}
