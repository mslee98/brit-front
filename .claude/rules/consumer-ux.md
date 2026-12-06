---
paths:
  - "src/features/trade/**"
  - "src/features/orders/**"
  - "src/activities/MatchingWaitingActivity.tsx"
---

<!-- Cursor `brit-front/.cursor/rules/consumer-ux.mdc`에서 이전(2026-12-06, 원본은 git 이력). 이 파일이 기준이다. -->

# Consumer UX

## 차단급 (모든 화면)

- 진입 직후 전면 시트·권한 요청 금지
- dismiss 라벨은 `닫기`
- 화면당 핵심 모션 1곳 (거래 찾기: 매칭 APNG/status)
- 카피는 해요체

## 거래 찾기 (MatchingWaiting / MATCHING Trade)

거래 찾기는 **Loading Screen이 아니라 Real-time Discovery Screen**이다.

- 후보 밀도: 0 / 1~2 / 3~4 / 5+ 건수 기준 Adaptive UI (`useMatchingDensity`)
- **Exact/Near 탭 분리 금지** — Exact 우선 단일 정렬 리스트
- 상단 고정: `{금액} Coin을 찾고 있어요` + 조건 바 + (density별 status) + `지금 찾은 거래 N개`
- 후보 리스트만 스크롤; Scroll Fog는 리스트 영역 overlay (3건+ 상시 top/bottom)
- 활성 매칭 중 X·하드웨어 뒤로: 확인 후 진입 전 화면(홈·거래소)으로 이탈 (`MatchingLeaveAlertDialog`, 버튼 `나가기`) — 매칭은 백그라운드 유지. 버튼 문구에 실제와 다른 도착지(예: `홈으로`)를 쓰지 않는다
- `찾기 중단`은 Secondary CTA — 확인 후 취소 (`TradeCancelAlertDialog`)
- Exact 자동 수락 sheet: **listFocused(5건+) 진입 후** 1회만; 행 탭은 항상 확인 sheet
- searching 첫 화면에 Push full card 금지 (밀도 높아진 뒤 subtle 유도만)
- Near 차이: `요청보다 N 적어요` / `많아요` (raw delta·영문 금지)
- 가짜 신뢰 등급·추천 판매자 badge 금지
