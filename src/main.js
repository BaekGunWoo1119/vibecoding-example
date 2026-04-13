import { GAME_HEIGHT, GAME_WIDTH } from './config.js';
import { GameUI } from './ui/GameUI.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { RankingScene } from './scenes/RankingScene.js';

const ui = new GameUI();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#08121f',
  scene: [BootScene, MenuScene, GameScene, GameOverScene, RankingScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
      gravity: { y: 0 }
    }
  },
  input: {
    gamepad: true
  }
});

game.ui = ui;

ui.onStart = (nickname) => {
  game.scene.stop('RankingScene');
  game.scene.stop('GameOverScene');
  game.scene.start('GameScene', { nickname });
};

ui.onRetry = () => {
  game.scene.stop('RankingScene');
  game.scene.stop('GameOverScene');
  game.scene.start('GameScene', { nickname: ui.nickname });
};

ui.onGoHome = () => {
  game.scene.stop('RankingScene');
  game.scene.stop('GameOverScene');
  game.scene.start('MenuScene');
};

ui.onOpenRanking = () => {
  game.scene.stop('GameOverScene');
  game.scene.start('RankingScene');
};

window.__ENDLESS_RUNNER_GAME__ = game;
