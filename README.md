# Phaser Endless Runner

기획서 기반으로 만든 실행형 Phaser 프로젝트입니다.

## 포함된 기능
- 시작 화면 / 게임 화면 / 일시정지 / 게임 오버 / 랭킹 화면
- 점프, 부스터, 체력, 코인, 장애물, 플랫폼 패턴
- 키보드 / 모바일 터치 / 게임패드 입력
- 점수와 랭킹의 로컬 저장(localStorage)
- REST API 연동 위치는 주석으로만 표시

## 실행 방법
Phaser 공식 문서는 개발 시 로컬 웹 서버 사용을 권장합니다. `file://`로 직접 열면 브라우저 보안 제한 때문에 문제가 생길 수 있습니다. citeturn251194search5turn251194search7

### 가장 간단한 방법 (Python)
```bash
cd phaser_endless_runner
python -m http.server 8080
```
그 다음 브라우저에서 `http://localhost:8080` 을 열면 됩니다.

## Phaser 로드 방식
이 프로젝트는 `index.html`에서 jsDelivr CDN의 Phaser 3 스크립트를 불러옵니다. Phaser 공식 문서도 CDN 또는 패키지 매니저 사용을 안내합니다. citeturn251194search1turn251194search3

## REST API 연동 위치
- `src/scenes/GameScene.js`
  - 점수 저장용 주석 위치
- `src/scenes/RankingScene.js`
  - 랭킹 조회용 주석 위치

## 참고
- 사운드 URL은 `src/config.js` 의 `SOUND_URLS`에 넣으면 됩니다.
- 그래픽은 임시 도형으로 구성되어 있어, 나중에 스프라이트로 바꾸기 쉽습니다.
