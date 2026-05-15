import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    // Background
    this.add.rectangle(cx, cy, 800, 600, 0x1a2e1a);

    // Title
    this.add.text(cx, 140, 'MONKEY MAYHEM', {
      fontSize: '52px',
      fontFamily: 'Courier New',
      color: '#ffe066',
      stroke: '#5a3000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, 200, 'Survive the gorilla horde!', {
      fontSize: '20px',
      fontFamily: 'Courier New',
      color: '#88ff88',
    }).setOrigin(0.5);

    // Play button
    const btn = this.add.text(cx, 340, '[ PLAY - CANOPY ]', {
      fontSize: '28px',
      fontFamily: 'Courier New',
      color: '#fff',
      backgroundColor: '#2d5c1a',
      padding: { x: 16, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setColor('#ffe066'));
    btn.on('pointerout',  () => btn.setColor('#ffffff'));
    btn.on('pointerdown', () => {
      this.scene.start('GameScene', { room: 'canopy' });
    });

    // Controls hint
    this.add.text(cx, 480, 'WASD: Move   SPACE/Click: Shoot   1-3: Switch Weapon', {
      fontSize: '14px',
      fontFamily: 'Courier New',
      color: '#669966',
    }).setOrigin(0.5);
  }
}
