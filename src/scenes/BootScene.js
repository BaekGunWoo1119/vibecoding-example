import { SOUND_URLS } from '../config.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    Object.entries(SOUND_URLS).forEach(([key, url]) => {
      if (url) this.load.audio(key, url);
    });
  }

  create() {
    this.scene.start('MenuScene');
  }
}
