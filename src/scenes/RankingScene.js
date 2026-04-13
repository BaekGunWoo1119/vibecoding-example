import { getLocalRanking } from '../storage.js';

export class RankingScene extends Phaser.Scene {
  constructor() {
    super('RankingScene');
  }

  create() {
    const ui = this.game.ui;
    ui.setMenuVisible(false);
    ui.setHudVisible(false);
    ui.setPauseVisible(false);
    ui.setGameOverVisible(false);
    ui.renderRanking(getLocalRanking());
    ui.setRankingVisible(true);

    // TODO: 백엔드 연동 시 여기에서 REST API로 랭킹 목록을 받아오세요.
    // 예시:
    // fetch('/api/ranking').then(...)
  }
}
