export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.payload = data;
  }

  create() {
    const ui = this.game.ui;
    ui.setHudVisible(false);
    ui.setPauseVisible(false);
    ui.setMenuVisible(false);
    ui.showGameOver(this.payload?.score ?? 0);
  }
}
