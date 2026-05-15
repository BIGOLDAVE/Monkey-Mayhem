import { TILE_SIZE, COLS, ROWS } from '../maps/rooms.js';

const EDGE_MARGIN = 1; // tiles from edge

export default class WaveManager {
  constructor(scene, mapBuilder) {
    this.scene = scene;
    this.map = mapBuilder;
    this.wave = 0;
    this.enemiesAlive = 0;
    this._spawnTimer = 0;
    this._betweenWaves = false;
    this._waveDelay = 3000;
    this._waveDelayTimer = 0;
    this.onWaveStart = null;   // callback(waveNum)
    this.onAllDead  = null;    // callback()
  }

  startNextWave() {
    this.wave += 1;
    this._betweenWaves = false;
    if (this.onWaveStart) this.onWaveStart(this.wave);
  }

  // Called by GameScene each frame
  update(delta) {
    if (this._betweenWaves) {
      this._waveDelayTimer -= delta;
      if (this._waveDelayTimer <= 0) {
        this.startNextWave();
      }
    }
  }

  // Call when an enemy dies
  onEnemyDied() {
    this.enemiesAlive = Math.max(0, this.enemiesAlive - 1);
    if (this.enemiesAlive === 0 && !this._betweenWaves) {
      this._betweenWaves = true;
      this._waveDelayTimer = this._waveDelay;
      if (this.onAllDead) this.onAllDead();
    }
  }

  registerEnemy() {
    this.enemiesAlive += 1;
  }

  // How many gorillas in this wave
  gorillasForWave(waveNum) {
    return 5 + (waveNum - 1) * 3;
  }

  // Returns array of walkable edge spawn positions {x, y} in world coords
  getSpawnPositions(count) {
    const positions = [];
    const edgeTiles = this._collectEdgeTiles();
    // Shuffle and pick
    for (let i = edgeTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [edgeTiles[i], edgeTiles[j]] = [edgeTiles[j], edgeTiles[i]];
    }
    const picked = edgeTiles.slice(0, Math.min(count, edgeTiles.length));
    for (const t of picked) {
      positions.push({
        x: t.col * TILE_SIZE + TILE_SIZE / 2,
        y: t.row * TILE_SIZE + TILE_SIZE / 2,
      });
    }
    return positions;
  }

  _collectEdgeTiles() {
    const tiles = [];
    const rows = ROWS;
    const cols = COLS;
    // Top and bottom rows (inner edge)
    for (let c = 1; c < cols - 1; c++) {
      if (this.map.isWalkable(c, 1)) tiles.push({ col: c, row: 1 });
      if (this.map.isWalkable(c, rows - 2)) tiles.push({ col: c, row: rows - 2 });
    }
    // Left and right columns
    for (let r = 1; r < rows - 1; r++) {
      if (this.map.isWalkable(1, r)) tiles.push({ col: 1, row: r });
      if (this.map.isWalkable(cols - 2, r)) tiles.push({ col: cols - 2, row: r });
    }
    return tiles;
  }
}
