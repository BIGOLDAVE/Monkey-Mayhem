import { TILE_SIZE, COLS, ROWS } from './rooms.js';

export default class MapBuilder {
  constructor(scene) {
    this.scene = scene;
    this.walls = null;
    this.pillars = null;
    this.tileGrid = [];
  }

  build(roomData) {
    this.tileGrid = roomData;
    this.walls   = this.scene.physics.add.staticGroup();
    this.pillars = this.scene.physics.add.staticGroup();

    for (let row = 0; row < roomData.length; row++) {
      for (let col = 0; col < roomData[row].length; col++) {
        const tile = roomData[row][col];
        const x = col * TILE_SIZE + TILE_SIZE / 2;
        const y = row * TILE_SIZE + TILE_SIZE / 2;

        // Floor always drawn
        this.scene.add.image(x, y, 'floor').setDepth(0);

        if (tile === 1) {
          const img = this.scene.physics.add.staticImage(x, y, 'wall').setDepth(1);
          this.walls.add(img);
        } else if (tile === 2) {
          const img = this.scene.physics.add.staticImage(x, y, 'pillar').setDepth(1);
          this.pillars.add(img);
        }
      }
    }

    return { walls: this.walls, pillars: this.pillars };
  }

  isWalkable(col, row) {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
    if (!this.tileGrid[row]) return false;
    return this.tileGrid[row][col] === 0;
  }

  getWorldWidth()  { return COLS * TILE_SIZE; }
  getWorldHeight() { return ROWS * TILE_SIZE; }
}
