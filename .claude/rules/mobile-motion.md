---
paths:
  - "src/**/*.{ts,tsx}"
  - "public/motion/**"
  - "src/assets/lottie/**"
  - "vite.config.ts"
---

<!-- Cursor `brit-front/.cursor/rules/mobile-motion.mdc`에서 이전(2026-12-06, 원본은 git 이력). 이 파일이 기준이다. -->

# Mobile Motion

키패드/BottomCTA: [mobile-keyboard.md](mobile-keyboard.md)

## APNG

- 경로: `public/motion/`
- 렌더: **[`ApngPlayer`](src/shared/components/ApngPlayer.tsx)** — fetch→blob→`<img>` (SW Cache API 응답을 `src`에 직접 넣지 않음)
- 금지: CSS `background-image`, canvas, 이미지 최적화 래퍼, `/motion/*.apng`를 `<img src>`에 직접 연결
- 파일명: **버저닝 필수** — 예: `moneybag-rotate.v1.apng` (교체 시 `v2`로 올려 SW 캐시 무효화)
- 레지스트리: [`motionAssets.ts`](src/features/trade/constants/motionAssets.ts)

## Lottie

- 경로: `src/assets/lottie/*.vN.json`
- 로드: **import / dynamic import** — [`lottieRegistry.ts`](src/assets/lottie/lottieRegistry.ts)
- 금지: `/lotties/...` URL fetch, `public/` URL 직접 참조
- 대용량(100KB+): `loadLottieAsset()` dynamic import
- 바텀시트·모달: `LottiePlayer` `mountWhen={open}` — 열린 뒤 mount
- `rendererSettings`: `preserveAspectRatio: 'xMidYMid meet'`, `progressiveLoad: true` ([`LottiePlayer`](src/shared/components/LottiePlayer.tsx))

## PWA Cache

- motion precache **금지** — [`vite.config.ts`](vite.config.ts) `globIgnores: ['**/motion/**', ...]`
- runtime: `/motion/*.apng` → **CacheFirst** (`brit-motion-v2`, statuses `[200]` only) + 파일명 버저닝
- Chromium: Cache API→`<img src>` 직접 연결 시 APNG 정지 → `ApngPlayer` blob 재생
- Lottie는 번들 import → `/lotties/` runtime rule 없음
- dev: SW 활성 시 에셋 교체는 **파일명 vN bump**로 검증

## 접근성 / prefers-reduced-motion

- **현재 제품 결정 B (의도적 예외)**: OS 「동작 줄이기」여도 **APNG·Lottie는 풀 재생**한다.
  - 이유: iOS 저전력/동작 줄이기에서 상태 그래픽이 비면 거래·가입 문맥이 끊김. APNG는 CSS로 루프만 끄기 어렵고 정적 포스터 미비.
  - 구현: [`ApngPlayer`](src/shared/components/ApngPlayer.tsx), [`LottiePlayer`](src/shared/components/LottiePlayer.tsx) — reduce 분기 없음 (주석에 리스크·탈출 경로 명시)
  - 범위 외: 금액(`AnimatedAmount`), 탭 스케일, 일부 CSS `@media (prefers-reduced-motion)` 는 기존처럼 reduce 존중
- **이후 후보**: A(정적 포스터 표시·루프 off) / C(앱 내 모션 토글)
- 화면당 핵심 모션 1곳 — [consumer-ux.md](consumer-ux.md) 그래픽 섹션

## breeze AnimateNumber (금액)

- 홈 잔액·금액 칩: [`AnimatedAmount`](src/shared/ui/AnimatedAmount.tsx) + [`useAmountReplay`](src/shared/hooks/useAmountReplay.ts)
- 금액 표기: `formatAmountNumber` / `formatCoinUnit` — `1,000,000` 콤마 형식
