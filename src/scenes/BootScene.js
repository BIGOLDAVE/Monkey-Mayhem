import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // All sprites are procedurally generated colored rectangles — no external assets needed
  }

  create() {
    this._generateTextures();
    this.scene.start('MenuScene');
  }

  _generateTextures() {
    const gfx = this.make.graphics({ x: 0, y: 0, add: false });

    // Chimp (player) — tan/beige box 24x24
    gfx.fillStyle(0xd4a96a);
    gfx.fillRect(0, 0, 24, 24);
    gfx.fillStyle(0xb8864e);
    gfx.fillRect(2, 2, 20, 20);
    // face dot eyes
    gfx.fillStyle(0x2a1a0a);
    gfx.fillRect(6, 7, 4, 4);
    gfx.fillRect(14, 7, 4, 4);
    // nose
    gfx.fillRect(9, 13, 6, 3);
    gfx.generateTexture('chimp', 24, 24);
    gfx.clear();

    // Gorilla — brown blocky box 32x32
    gfx.fillStyle(0x5c3d1e);
    gfx.fillRect(0, 0, 32, 32);
    gfx.fillStyle(0x3d2510);
    gfx.fillRect(3, 3, 26, 26);
    gfx.fillStyle(0x1a0a00);
    gfx.fillRect(8, 10, 5, 5);
    gfx.fillRect(19, 10, 5, 5);
    gfx.fillRect(11, 18, 10, 4);
    gfx.generateTexture('gorilla', 32, 32);
    gfx.clear();

    // Runner Gorilla — smaller, olive colored 24x24
    gfx.fillStyle(0x6b7c2e);
    gfx.fillRect(0, 0, 24, 24);
    gfx.fillStyle(0x4a5a1e);
    gfx.fillRect(2, 2, 20, 20);
    gfx.fillStyle(0x1a1a00);
    gfx.fillRect(5, 7, 4, 4);
    gfx.fillRect(15, 7, 4, 4);
    gfx.generateTexture('runner_gorilla', 24, 24);
    gfx.clear();

    // Orangutan — large orange box 64x64
    gfx.fillStyle(0xe8720c);
    gfx.fillRect(0, 0, 64, 64);
    gfx.fillStyle(0xc45a08);
    gfx.fillRect(4, 4, 56, 56);
    gfx.fillStyle(0x1a0800);
    gfx.fillRect(14, 18, 10, 10);
    gfx.fillRect(40, 18, 10, 10);
    gfx.fillRect(20, 36, 24, 8);
    gfx.generateTexture('orangutan', 64, 64);
    gfx.clear();

    // Bullet — small yellow dot 6x6
    gfx.fillStyle(0xffee00);
    gfx.fillCircle(3, 3, 3);
    gfx.generateTexture('bullet', 6, 6);
    gfx.clear();

    // Wall tile — dark green/brown 32x32
    gfx.fillStyle(0x2d4a1e);
    gfx.fillRect(0, 0, 32, 32);
    gfx.fillStyle(0x1e3214);
    gfx.fillRect(1, 1, 30, 30);
    gfx.fillStyle(0x3d6128);
    gfx.fillRect(2, 2, 6, 6);
    gfx.fillRect(16, 2, 6, 6);
    gfx.fillRect(2, 16, 6, 6);
    gfx.fillRect(16, 16, 6, 6);
    gfx.generateTexture('wall', 32, 32);
    gfx.clear();

    // Floor tile — medium green 32x32
    gfx.fillStyle(0x2e5c1a);
    gfx.fillRect(0, 0, 32, 32);
    gfx.fillStyle(0x356b1e);
    gfx.fillRect(1, 1, 14, 14);
    gfx.fillRect(17, 17, 14, 14);
    gfx.generateTexture('floor', 32, 32);
    gfx.clear();

    // Pillar — solid dark block 32x32
    gfx.fillStyle(0x1a3010);
    gfx.fillRect(0, 0, 32, 32);
    gfx.fillStyle(0x243d18);
    gfx.fillRect(4, 4, 24, 24);
    gfx.generateTexture('pillar', 32, 32);
    gfx.clear();

    gfx.destroy();
  }
}
