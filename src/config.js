export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const PIXELS_PER_SPEED = 42;

export const STORAGE_KEYS = {
  nickname: 'runner.nickname',
  settings: 'runner.settings',
  ranking: 'runner.ranking'
};

export const DEFAULT_SETTINGS = {
  soundOn: false,
  touchControlsOn: false
};

export const GAME_DEFAULTS = {
  startHp: 3,
  startSpeed: 5,
  maxSpeed: 100,
  speedIncreaseEverySec: 10,
  speedIncreaseAmount: 0.5,
  hitSpeedPenalty: 1,
  minSpeed: 5,
  boostMultiplier: 1.5,
  boostDurationMs: 4000,
  hitInvulnerabilityMs: 1000,
  boosterCost: 100,
  maxBoosterCharges: 1,
  scorePerSecond: 10,
  gravity: 1600,
  jumpVelocity: -760,
  minPlatformWidth: 180,
  maxPlatformWidth: 420,
  minGap: 80,
  maxGap: 175,
  platformThickness: 24,
  obstacleMinIntervalMs: 1000,
  obstacleMaxIntervalMs: 2000,
  minObstacleDistancePx: 300
};

// 사운드는 사용자가 직접 src를 넣어 교체할 수 있도록 빈 자리만 둡니다.
export const SOUND_URLS = {
  bgm: '',
  jump: '',
  hit: '',
  coin: ''
};
