import { loadNickname, loadSettings, saveNickname, saveSettings, getLocalRanking } from '../storage.js';

export class GameUI {
  constructor() {
    this.onStart = () => {};
    this.onRetry = () => {};
    this.onGoHome = () => {};
    this.onResume = () => {};
    this.onPause = () => {};
    this.onOpenRanking = () => {};
    this.onTouchJump = () => {};
    this.onTouchBoost = () => {};
    this.onToggleTouchControls = () => {};
    this.onToggleSound = () => {};

    this.settings = loadSettings();
    this.nickname = loadNickname();

    this.cacheDom();
    this.bindEvents();
    this.syncSettingsUi();
    this.updateNickname(this.nickname);
    this.renderRanking(getLocalRanking());
  }

  cacheDom() {
    this.menuOverlay = document.getElementById('menu-overlay');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.gameOverOverlay = document.getElementById('gameover-overlay');
    this.rankingOverlay = document.getElementById('ranking-overlay');
    this.hudRoot = document.getElementById('hud-root');
    this.touchControls = document.getElementById('touch-controls');

    this.nicknameInput = document.getElementById('nickname-input');
    this.nicknameInput.value = this.nickname;

    this.hudName = document.getElementById('hud-name');
    this.hudScore = document.getElementById('hud-score');
    this.hudHp = document.getElementById('hud-hp');
    this.hudSpeed = document.getElementById('hud-speed');
    this.boosterFill = document.getElementById('booster-fill');
    this.boosterText = document.getElementById('booster-text');
    this.finalScoreText = document.getElementById('final-score-text');
    this.rankingTbody = document.getElementById('ranking-tbody');

    this.touchToggle = document.getElementById('touch-toggle');
    this.soundToggle = document.getElementById('sound-toggle');
  }

  bindEvents() {
    document.getElementById('start-btn').addEventListener('click', () => {
      const nickname = (this.nicknameInput.value || 'Guest').trim().slice(0, 16) || 'Guest';
      this.nickname = nickname;
      saveNickname(nickname);
      this.onStart(nickname);
    });

    document.getElementById('open-ranking-btn').addEventListener('click', () => this.onOpenRanking());
    document.getElementById('pause-btn').addEventListener('click', () => this.onPause());
    document.getElementById('resume-btn').addEventListener('click', () => this.onResume());
    document.getElementById('pause-restart-btn').addEventListener('click', () => this.onRetry());
    document.getElementById('pause-home-btn').addEventListener('click', () => this.onGoHome());
    document.getElementById('retry-btn').addEventListener('click', () => this.onRetry());
    document.getElementById('gameover-home-btn').addEventListener('click', () => this.onGoHome());
    document.getElementById('gameover-ranking-btn').addEventListener('click', () => this.onOpenRanking());
    document.getElementById('ranking-home-btn').addEventListener('click', () => this.onGoHome());
    document.getElementById('ranking-retry-btn').addEventListener('click', () => this.onRetry());

    document.getElementById('jump-touch-btn').addEventListener('pointerdown', () => this.onTouchJump());
    document.getElementById('boost-touch-btn').addEventListener('pointerdown', () => this.onTouchBoost());

    this.touchToggle.addEventListener('change', (event) => {
      this.settings.touchControlsOn = !!event.target.checked;
      saveSettings(this.settings);
      this.setTouchControlsVisible(this.settings.touchControlsOn);
      this.onToggleTouchControls(this.settings.touchControlsOn);
    });

    this.soundToggle.addEventListener('change', (event) => {
      this.settings.soundOn = !!event.target.checked;
      saveSettings(this.settings);
      this.onToggleSound(this.settings.soundOn);
    });
  }

  syncSettingsUi() {
    this.touchToggle.checked = !!this.settings.touchControlsOn;
    this.soundToggle.checked = !!this.settings.soundOn;
  }

  setMenuVisible(visible) {
    this.menuOverlay.classList.toggle('active', visible);
    this.menuOverlay.classList.toggle('hidden', !visible);
  }

  setHudVisible(visible) {
    this.hudRoot.classList.toggle('hidden', !visible);
  }

  setPauseVisible(visible) {
    this.pauseOverlay.classList.toggle('active', visible);
    this.pauseOverlay.classList.toggle('hidden', !visible);
  }

  setGameOverVisible(visible) {
    this.gameOverOverlay.classList.toggle('active', visible);
    this.gameOverOverlay.classList.toggle('hidden', !visible);
  }

  setRankingVisible(visible) {
    this.rankingOverlay.classList.toggle('active', visible);
    this.rankingOverlay.classList.toggle('hidden', !visible);
  }

  setTouchControlsVisible(visible) {
    this.touchControls.classList.toggle('hidden', !visible);
  }

  updateHud({ nickname, score, hp, speed, boosterCoins, boosterReady }) {
    if (nickname) this.updateNickname(nickname);
    this.hudScore.textContent = String(score);
    this.hudHp.textContent = String(hp);
    this.hudSpeed.textContent = Number(speed).toFixed(1);
    const percent = boosterReady ? 100 : Math.min(100, boosterCoins);
    this.boosterFill.style.width = `${percent}%`;
    this.boosterText.textContent = boosterReady ? 'READY' : `${boosterCoins} / 100`;
  }

  updateNickname(name) {
    this.hudName.textContent = name || 'Guest';
  }

  showGameOver(score) {
    this.finalScoreText.textContent = `점수: ${score}`;
    this.setGameOverVisible(true);
  }

  renderRanking(entries) {
    this.rankingTbody.innerHTML = '';
    const source = entries.length ? entries : [{ nickname: '기록 없음', score: 0 }];
    source.slice(0, 10).forEach((entry, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${index + 1}</td><td>${entry.nickname}</td><td>${entry.score}</td>`;
      this.rankingTbody.appendChild(tr);
    });
  }
}
