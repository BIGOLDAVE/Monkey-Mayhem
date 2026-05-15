import Phaser from 'phaser';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this._score     = data?.score     ?? 0;
    this._highScore = data?.highScore ?? 0;
    this._wave      = data?.wave      ?? 1;
  }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.add.rectangle(cx, cy, 800, 600, 0x0d1a0d);

    this.add.text(cx, 140, 'GAME OVER', {
      fontSize: '56px', fontFamily: 'Courier New',
      color: '#ff3333', stroke: '#330000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, 230, `Score: ${this._score}`, {
      fontSize: '28px', fontFamily: 'Courier New', color: '#ffe066',
    }).setOrigin(0.5);

    this.add.text(cx, 275, `Wave reached: ${this._wave}`, {
      fontSize: '22px', fontFamily: 'Courier New', color: '#88ff88',
    }).setOrigin(0.5);

    this.add.text(cx, 315, `High Score: ${this._highScore}`, {
      fontSize: '20px', fontFamily: 'Courier New', color: '#aaaaaa',
    }).setOrigin(0.5);

    const playAgain = this.add.text(cx, 410, '[ PLAY AGAIN ]', {
      fontSize: '26px', fontFamily: 'Courier New', color: '#ffffff',
      backgroundColor: '#2d5c1a', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    playAgain.on('pointerover', () => playAgain.setColor('#ffe066'));
    playAgain.on('pointerout',  () => playAgain.setColor('#ffffff'));
    playAgain.on('pointerdown', () => {
      this.scene.start('GameScene', { room: 'canopy' });
    });

    const menu = this.add.text(cx, 470, '[ MAIN MENU ]', {
      fontSize: '20px', fontFamily: 'Courier New', color: '#aaaaaa',
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    menu.on('pointerover', () => menu.setColor('#ffe066'));
    menu.on('pointerout',  () => menu.setColor('#aaaaaa'));
    menu.on('pointerdown', () => this.scene.start('MenuScene'));
  }
}
