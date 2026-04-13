import { GAME_DEFAULTS, GAME_HEIGHT, GAME_WIDTH, PIXELS_PER_SPEED } from '../config.js';
import { getLocalRanking, saveScoreToLocalRanking } from '../storage.js';

const COIN_TYPES = [
  { value: 1, weight: 84, color: 0xf4d35e },
  { value: 5, weight: 12, color: 0x63e6be },
  { value: 10, weight: 4, color: 0x69c3ff }
];

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.nickname = data?.nickname || 'Guest';
  }

  create() {
    this.world = { nextX: 0, lastObstacleWorldX: -9999 };
    this.state = {
      hp: GAME_DEFAULTS.startHp,
      baseSpeed: GAME_DEFAULTS.startSpeed,
      score: 0,
      boosterCoins: 0,
      boosterCharges: 0,
      boostUntil: 0,
      invulnerableUntil: 0,
      paused: false,
      gameOver: false,
      elapsedSpeedUp: 0,
      currentEffectiveSpeed: GAME_DEFAULTS.startSpeed,
      backgroundShift: 0,
      lastScoreSaveDone: false
    };

    this.setupWorld();
    this.setupUiBindings();
    this.createPlayer();
    this.createGroups();
    this.generateInitialWorld();
    this.setupCollisions();
    this.setupInputs();
    this.applyVisibilityForPlay();
    this.updateHud();
  }

  setupWorld() {
    this.physics.world.gravity.y = GAME_DEFAULTS.gravity;
    this.physics.world.setBounds(0, 0, Number.MAX_SAFE_INTEGER / 4, GAME_HEIGHT);
    this.cameras.main.setBounds(0, 0, Number.MAX_SAFE_INTEGER / 4, GAME_HEIGHT);
    this.cameras.main.setBackgroundColor('#7cc8ff');

    this.sky = this.add.rectangle(0, 0, 4000, GAME_HEIGHT, 0x79c9ff).setOrigin(0, 0).setScrollFactor(0.1);
    this.farMountains = this.add.tileSprite(0, GAME_HEIGHT - 330, GAME_WIDTH, 190, null)
      .setOrigin(0, 0)
      .setScrollFactor(0);
    this.midHills = this.add.tileSprite(0, GAME_HEIGHT - 210, GAME_WIDTH, 120, null)
      .setOrigin(0, 0)
      .setScrollFactor(0);

    this.drawParallax();
  }

  drawParallax() {
    const g = this.add.graphics().setScrollFactor(0);
    for (let i = 0; i < 10; i += 1) {
      g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.15, 0.35));
      g.fillCircle(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(30, 220), Phaser.Math.Between(2, 5));
    }
    for (let i = 0; i < 7; i += 1) {
      const x = i * 240 - 60;
      g.fillStyle(0x6189b6, 0.65);
      g.fillTriangle(x, GAME_HEIGHT - 140, x + 120, GAME_HEIGHT - 360, x + 260, GAME_HEIGHT - 140);
      g.fillStyle(0x4f709a, 0.85);
      g.fillTriangle(x + 120, GAME_HEIGHT - 120, x + 250, GAME_HEIGHT - 300, x + 380, GAME_HEIGHT - 120);
    }
    for (let i = 0; i < 10; i += 1) {
      const x = i * 170 - 40;
      g.fillStyle(0x5c9958, 0.95);
      g.fillRect(x, GAME_HEIGHT - 98, 220, 98);
      g.fillStyle(0x6db46a, 0.4);
      g.fillRect(x, GAME_HEIGHT - 112, 220, 16);
    }
  }

  createGroups() {
    this.platforms = [];
    this.obstacles = this.physics.add.group({ allowGravity: false, immovable: true });
    this.coins = this.physics.add.group({ allowGravity: false, immovable: true });
  }

  createPlayer() {
    this.player = this.add.rectangle(170, 400, 52, 84, 0x2d3142);
    this.physics.add.existing(this.player);
    this.player.body.setSize(52, 84);
    this.player.body.setCollideWorldBounds(false);
    this.player.body.setMaxVelocity(99999, 1600);
    this.player.body.setDragX(0);
    this.player.body.setFrictionX(1);
    this.player.body.setOffset(0, 0);
    this.playerState = 'run';
    this.playerBlinkTween = null;
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -260, 0);
  }

  setupCollisions() {
    this.platforms.forEach((platform) => {
      this.physics.add.collider(this.player, platform);
    });
    this.physics.add.overlap(this.player, this.obstacles, this.handleObstacleHit, null, this);
    this.physics.add.overlap(this.player, this.coins, this.handleCoinCollect, null, this);
  }

  setupInputs() {
    this.keys = this.input.keyboard.addKeys({
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      boost: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.input.keyboard.on('keydown-SPACE', () => this.tryJump());
    this.input.keyboard.on('keydown-SHIFT', () => this.tryUseBoost());
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
  }

  setupUiBindings() {
    const ui = this.game.ui;
    ui.updateNickname(this.nickname);
    ui.onTouchJump = () => this.tryJump();
    ui.onTouchBoost = () => this.tryUseBoost();
    ui.onPause = () => this.togglePause();
    ui.onResume = () => this.togglePause(false);
    ui.onRetry = () => this.restartGame();
    ui.onGoHome = () => this.goHome();
    ui.onOpenRanking = () => this.openRanking();
    ui.onToggleTouchControls = (value) => {
      if (!this.state.gameOver) ui.setTouchControlsVisible(!!value);
    };
    ui.onToggleSound = () => {};
  }

  applyVisibilityForPlay() {
    const ui = this.game.ui;
    ui.setMenuVisible(false);
    ui.setPauseVisible(false);
    ui.setGameOverVisible(false);
    ui.setRankingVisible(false);
    ui.setHudVisible(true);
    const wantsTouch = ui.settings.touchControlsOn || this.input.touch?.enabled;
    ui.setTouchControlsVisible(!!wantsTouch);
  }

  generateInitialWorld() {
    this.addGroundSegment(0, 580, 1000);
    this.world.nextX = 960;
    for (let i = 0; i < 14; i += 1) {
      this.generateNextChunk();
    }
  }

  addPlatform(x, y, width, height, color = 0x3d6a49) {
    const rect = this.add.rectangle(x + width / 2, y + height / 2, width, height, color).setOrigin(0.5, 0.5);
    this.physics.add.existing(rect, true);
    rect.body.setSize(width, height);
    rect.platformData = { x, y, width, height };
    this.platforms.push(rect);
    this.physics.add.collider(this.player, rect);
    return rect;
  }

  addGroundSegment(x, y, width) {
    return this.addPlatform(x, y, width, GAME_HEIGHT - y, 0x417953);
  }

  addFloatingPlatform(x, y, width) {
    return this.addPlatform(x, y, width, GAME_DEFAULTS.platformThickness, 0x6b8f71);
  }

  generateNextChunk() {
    const gap = Phaser.Math.Between(GAME_DEFAULTS.minGap, GAME_DEFAULTS.maxGap);
    const startX = this.world.nextX + gap;
    const roll = Phaser.Math.Between(0, 99);

    if (roll < 34) {
      const width = Phaser.Math.Between(280, 520);
      const y = 580;
      const platform = this.addGroundSegment(startX, y, width);
      this.decoratePlatform(platform, { obstaclesAllowed: true, coinsAllowed: true });
      this.world.nextX = startX + width;
      return;
    }

    if (roll < 67) {
      const width = Phaser.Math.Between(GAME_DEFAULTS.minPlatformWidth, GAME_DEFAULTS.maxPlatformWidth);
      const y = Phaser.Math.Between(380, 480);
      const platform = this.addFloatingPlatform(startX, y, width);
      this.decoratePlatform(platform, { obstaclesAllowed: true, coinsAllowed: true });
      this.world.nextX = startX + width;
      return;
    }

    const groundWidth = Phaser.Math.Between(260, 460);
    const ground = this.addGroundSegment(startX, 580, groundWidth);
    const topWidth = Phaser.Math.Between(170, 280);
    const topX = startX + Phaser.Math.Between(40, Math.max(60, groundWidth - topWidth - 30));
    const topY = Phaser.Math.Between(380, 460);
    const top = this.addFloatingPlatform(topX, topY, topWidth);
    this.decoratePlatform(ground, { obstaclesAllowed: true, coinsAllowed: false });
    this.decoratePlatform(top, { obstaclesAllowed: true, coinsAllowed: true });
    this.world.nextX = startX + groundWidth;
  }

  decoratePlatform(platform, options = {}) {
    const { x, y, width, height } = platform.platformData;
    const coinLineY = y - 28;
    const centerX = x + width / 2;

    if (options.coinsAllowed) {
      const coinCount = Phaser.Math.Clamp(Math.floor(width / 80), 1, 5);
      for (let i = 0; i < coinCount; i += 1) {
        const coinX = x + 38 + i * ((width - 76) / Math.max(1, coinCount - 1));
        this.spawnCoin(coinX, coinLineY);
      }
    }

    const now = this.player?.x || 0;
    const enoughDistance = centerX - this.world.lastObstacleWorldX >= GAME_DEFAULTS.minObstacleDistancePx;
    const obstacleChance = Phaser.Math.Between(0, 99);
    if (options.obstaclesAllowed && width >= 150 && enoughDistance && centerX > now + 320 && obstacleChance < 55) {
      this.spawnObstacle(centerX, y - height / 2 - 18);
      this.world.lastObstacleWorldX = centerX;
    }
  }

  spawnObstacle(x, y) {
    const obstacle = this.add.rectangle(x, y, 42, 42, 0xd9534f);
    this.physics.add.existing(obstacle);
    obstacle.body.setAllowGravity(false);
    obstacle.body.setImmovable(true);
    obstacle.body.setSize(42, 42);
    obstacle.body.moves = false;
    this.obstacles.add(obstacle);
  }

  pickCoinType() {
    const totalWeight = COIN_TYPES.reduce((sum, item) => sum + item.weight, 0);
    let roll = Phaser.Math.Between(1, totalWeight);
    for (const item of COIN_TYPES) {
      roll -= item.weight;
      if (roll <= 0) return item;
    }
    return COIN_TYPES[0];
  }

  spawnCoin(x, y) {
    const coinType = this.pickCoinType();
    const coin = this.add.circle(x, y, 12, coinType.color);
    coin.setStrokeStyle(2, 0xffffff, 0.6);
    this.physics.add.existing(coin);
    coin.body.setAllowGravity(false);
    coin.body.setImmovable(true);
    coin.body.setCircle(12);
    coin.body.moves = false;
    coin.coinValue = coinType.value;
    this.coins.add(coin);
  }

  tryJump() {
    if (this.state.paused || this.state.gameOver) return;
    if (this.player.body.blocked.down || this.player.body.touching.down) {
      this.player.body.setVelocityY(GAME_DEFAULTS.jumpVelocity);
      this.playerState = 'jump';
      this.player.setFillStyle(0x385f71);
    }
  }

  tryUseBoost() {
    if (this.state.paused || this.state.gameOver) return;
    if (this.state.boosterCharges <= 0) return;
    this.state.boosterCharges -= 1;
    this.state.boosterCoins = 0;
    this.state.boostUntil = this.time.now + GAME_DEFAULTS.boostDurationMs;
    this.player.setStrokeStyle(4, 0x69c3ff, 0.85);
    this.updateHud();
  }

  handleObstacleHit(player, obstacle) {
    if (!player.active || !obstacle.active) return;
    if (this.time.now < this.state.invulnerableUntil) return;

    this.state.hp -= 1;
    this.state.invulnerableUntil = this.time.now + GAME_DEFAULTS.hitInvulnerabilityMs;

    if (this.time.now >= this.state.boostUntil) {
      this.state.baseSpeed = Math.max(GAME_DEFAULTS.minSpeed, this.state.baseSpeed - GAME_DEFAULTS.hitSpeedPenalty);
    }

    this.flashPlayer();
    obstacle.destroy();
    this.updateHud();

    if (this.state.hp <= 0) {
      this.finishGame();
    }
  }

  handleCoinCollect(player, coin) {
    if (!coin.active) return;
    const value = coin.coinValue || 1;
    this.state.score += value;
    this.state.boosterCoins += value;
    if (this.state.boosterCoins >= GAME_DEFAULTS.boosterCost && this.state.boosterCharges < GAME_DEFAULTS.maxBoosterCharges) {
      this.state.boosterCharges = 1;
      this.state.boosterCoins = GAME_DEFAULTS.boosterCost;
    }
    coin.destroy();
    this.updateHud();
  }

  flashPlayer() {
    if (this.playerBlinkTween) this.playerBlinkTween.stop();
    this.playerBlinkTween = this.tweens.add({
      targets: this.player,
      alpha: { from: 1, to: 0.25 },
      yoyo: true,
      repeat: 4,
      duration: 80,
      onComplete: () => {
        this.player.alpha = 1;
      }
    });
  }

  togglePause(forceState) {
    if (this.state.gameOver) return;
    const nextState = typeof forceState === 'boolean' ? forceState : !this.state.paused;
    this.state.paused = nextState;
    this.physics.world.isPaused = nextState;
    this.game.ui.setPauseVisible(nextState);
    this.game.ui.setTouchControlsVisible(nextState ? false : (this.game.ui.settings.touchControlsOn || this.input.touch?.enabled));
  }

  restartGame() {
    this.scene.stop('GameOverScene');
    this.scene.stop('RankingScene');
    this.scene.start('GameScene', { nickname: this.nickname });
  }

  goHome() {
    this.scene.stop('GameOverScene');
    this.scene.stop('RankingScene');
    this.scene.start('MenuScene');
  }

  openRanking() {
    this.scene.stop('GameOverScene');
    this.scene.start('RankingScene');
  }

  update(_time, delta) {
    if (this.state.paused || this.state.gameOver) return;

    const dt = delta / 1000;
    const gamepad = this.input.gamepad?.getPad(0);
    this.handleGamepad(gamepad);

    this.state.elapsedSpeedUp += dt;
    while (this.state.elapsedSpeedUp >= GAME_DEFAULTS.speedIncreaseEverySec) {
      this.state.elapsedSpeedUp -= GAME_DEFAULTS.speedIncreaseEverySec;
      this.state.baseSpeed = Math.min(GAME_DEFAULTS.maxSpeed, this.state.baseSpeed + GAME_DEFAULTS.speedIncreaseAmount);
    }

    const boostActive = this.time.now < this.state.boostUntil;
    const effectiveSpeed = Math.min(
      GAME_DEFAULTS.maxSpeed,
      this.state.baseSpeed * (boostActive ? GAME_DEFAULTS.boostMultiplier : 1)
    );
    this.state.currentEffectiveSpeed = effectiveSpeed;

    this.player.body.setVelocityX(effectiveSpeed * PIXELS_PER_SPEED);

    if ((this.player.body.blocked.down || this.player.body.touching.down) && this.playerState !== 'run') {
      this.playerState = 'run';
      this.player.setFillStyle(0x2d3142);
      if (!boostActive) this.player.setStrokeStyle();
    }

    if (!boostActive && this.player.strokeColor) {
      this.player.setStrokeStyle();
    }

    if (this.player.y > GAME_HEIGHT + 120) {
      this.finishGame();
      return;
    }

    this.state.score += GAME_DEFAULTS.scorePerSecond * dt;

    while (this.world.nextX < this.player.x + GAME_WIDTH * 1.5) {
      this.generateNextChunk();
    }

    this.cleanupObjects();
    this.updateHud();
  }

  handleGamepad(gamepad) {
    if (!gamepad) return;
    if (gamepad.justPressed(0, 250)) this.tryJump();
    if (gamepad.justPressed(1, 250)) this.tryUseBoost();
    if (gamepad.justPressed(9, 250)) this.togglePause();
  }

  cleanupObjects() {
    const limit = this.player.x - 500;

    this.platforms = this.platforms.filter((platform) => {
      if (platform.platformData.x + platform.platformData.width < limit) {
        platform.destroy();
        return false;
      }
      return true;
    });

    this.obstacles.getChildren().forEach((obstacle) => {
      if (obstacle.x < limit) obstacle.destroy();
    });

    this.coins.getChildren().forEach((coin) => {
      if (coin.x < limit) coin.destroy();
    });
  }

  updateHud() {
    this.game.ui.updateHud({
      nickname: this.nickname,
      score: Math.floor(this.state.score),
      hp: this.state.hp,
      speed: this.state.currentEffectiveSpeed,
      boosterCoins: this.state.boosterCharges > 0 ? 100 : Math.min(100, this.state.boosterCoins),
      boosterReady: this.state.boosterCharges > 0
    });
  }

  finishGame() {
    if (this.state.gameOver) return;
    this.state.gameOver = true;
    this.physics.world.isPaused = true;
    this.game.ui.setTouchControlsVisible(false);

    const finalScore = Math.floor(this.state.score);
    const ranking = saveScoreToLocalRanking({ nickname: this.nickname, score: finalScore });
    this.game.ui.renderRanking(ranking);

    // TODO: 백엔드 연동 시 여기에서 REST API로 최고 점수/랭킹 저장 요청을 보내세요.
    // 예시:
    // fetch('/api/score', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ nickname: this.nickname, score: finalScore })
    // })
    //   .then((response) => response.json())
    //   .then((result) => { /* 서버 검증 결과 처리 */ });
    //
    // TODO: 백엔드 작업 시 점수 위변조 방지 검증 로직을 반드시 서버에서 처리하세요.

    this.scene.launch('GameOverScene', { score: finalScore });
  }
}
