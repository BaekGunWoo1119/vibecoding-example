export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#10233f');
    this.drawBackdrop();
    const ui = this.game.ui;
    ui.setMenuVisible(true);
    ui.setPauseVisible(false);
    ui.setGameOverVisible(false);
    ui.setRankingVisible(false);
    ui.setHudVisible(false);
    ui.setTouchControlsVisible(false);
  }

  drawBackdrop() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x18365d, 0x18365d, 0x08121f, 0x08121f, 1);
    g.fillRect(0, 0, this.scale.width, this.scale.height);

    for (let i = 0; i < 6; i += 1) {
      const width = 180 + i * 50;
      const height = 220 + i * 24;
      const x = i * 230 - 60;
      const y = this.scale.height - height + Phaser.Math.Between(-18, 18);
      g.fillStyle(0x12253b, 0.65);
      g.fillRect(x, y, width, height);
    }

    for (let i = 0; i < 24; i += 1) {
      g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.2, 0.5));
      g.fillCircle(Phaser.Math.Between(0, this.scale.width), Phaser.Math.Between(20, 260), Phaser.Math.Between(1, 3));
    }
  }
}
