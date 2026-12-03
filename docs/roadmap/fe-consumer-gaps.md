# Brit FE 소비자 앱 미비 · 작은 블록 (FE-B*)

작성: 2026-12-03  
범위: `brit-front` 소비자 앱 (Embed·Admin·Partner 포털은 제외, 겹치면 메모만)  
목적: 전수 리뷰에서 나온 **카피·가드·스텁·거래소 후속·재사용**을 **한 세션·한 PR** 크기로 쪼갠다.  
상위 큐: [`backlog-checklist.md`](./backlog-checklist.md) §10.  
방식: 머니 하드닝(SEC-B*)와 같이 **작은 블록만** 착수·머지한다. 블록을 건너뛰지 말고, Done 기준을 만족하면 `[x]`로 바꾼다.

범례: `[ ]` 미착수 · `[~]` 부분 · `[x]` 완료

---

## 0. 현재 상태 한눈에 (2026-12-03)

| 영역 | HTTP 실연동 | 메모 |
|------|-------------|------|
| C2C 구매·판매·매칭·입금·분쟁 | 동작 | Compose/MatchingWaiting/Trade/SellOrderDetail |
| 거래소 browse → Apply | 동작 | 필터·페이지네이션은 후속 (FE-B10·B11) |
| 아이디 찾기 · 비밀번호 재설정 · PIN 변경/분실 재설정 | 동작 | draft 유지. PIN reset = FE-B5b |
| 고객센터 허브 · 가이드(로그인·PIN) | 동작 (FE만) | 홈·My → `Support` 허브 → 챗봇형 가이드. 상담은 `openSupportContact` 안내 시트 (실채팅·실 URL 후속) — [`support.md`](../domains/support.md) |
| 앱 내 충전/환전 | Embed 전용 | 연결 목록은 My·설정 (FE-B4) |
| Store·Community·패스키 | 플레이스홀더 | P2 (이 문서 밖) |

**Mock (`VITE_USE_MOCK=true`):** 로컬 P2P 데모만 E2E. 거래소 Apply·sellFlow·파트너 목록은 막히거나 비어 있음. 블록 작업은 기본적으로 **HTTP 모드** 기준으로 Done를 잡는다.

---

## 1. 권장 진행 순서 (한 줄씩)

```text
~~FE-B1~~ → ~~B2~~ → ~~B3~~ → ~~B4~~ → ~~B5~~ → ~~B5b~~ → ~~B6~~ → ~~B7~~ → ~~CS-MVP~~ → B8 → B9 → B10 → B11 → B12 → B13
```

- **B1–B7 (+B5b) · FE-CS-MVP**: 완료 (2026-12). **다음 작은 블록: B8**
- **B8–B9**: 권한·지갑 표시 정합
- **B10–B11**: 거래소 후속 (EX-4)
- **B12–B13**: 데드 코드·재사용 정리 (기능 변경 최소)
- **고객센터 후속**: 나머지 트리(FE-CS-2, **B9 뒤**) → 실채팅 API·Admin → `chat` 리프 실채팅(FE-CS-3) — [`support.md`](../domains/support.md) §7
- **통합 순서**: [`backlog-checklist.md`](./backlog-checklist.md) §10 「통합 진행 순서」

병렬 가능: B12는 B8과 독립. B10·B11은 API 이미 있으면 FE만.

---

## 2. 블록 표

| ID | 항목 | 상태 | 백로그 | Done 기준 (짧게) |
|----|------|------|--------|------------------|
| **FE-B1** | 홈 퀵액션 · 「고객센터」 | `[x]` | — | 고객센터 칸 + 구매/거래소 카피·헤드셋 아이콘 (2026-12) |
| **FE-B2** | 거래소 Sell 칩 UX | `[x]` | EX-4 | 모드 칩 제거 → `MarketSellEntryButton` 판매 CTA (2026-12) |
| **FE-B3** | Compose 활성거래 클라이언트 가드 | `[x]` | — | `useNewTradeBlocked` 공통 · Compose/홈/거래소 자동찾기 (2026-12) |
| **FE-B4** | (재정의) 업체 연결 진입 | `[x]` | MC-4 | My 숏컷 + 설정 카피 + 빈 상태 CTA (2026-12) |
| **FE-B5** | 거래 PIN 분실 UX | `[x]` | AC-3 reset | 1차 안내 화면 (2026-12). **FE-B5b**에서 실제 재설정 플로우로 교체 |
| **FE-B5b** | 거래 PIN 분실 재설정 API+FE | `[x]` | AC-3 reset | Nest verify-identity/reset + FE verify→create→confirm (2026-12) |
| **FE-B6** | 복구 PIN 모름 · CS 안내 | `[x]` | AC-4b | placeholder 안내 시트 + `openSupportContact` 단일 경로 (2026-12). 실 URL 후속 |
| **FE-B7** | 거래 상세 문의하기 | `[x]` | TX-6 | `openSupportContact({ source: 'transaction-detail', tradeId })` (2026-12) |
| **FE-CS-MVP** | 고객센터 허브 + 가이드 | `[x]` | — | `Support` 허브 · `SupportGuide` 챗봇형 · 트리 login/PIN · 홈·My 진입 (2026-12) |
| **FE-B8** | `canTrade` / 환전 권한 UI | `[x]` | MC-7 | `mePermissions` + `useNewTradeBlocked` 권한 사유 · 홈 Callout · Compose/거래소/업체연결 (2026-12) |
| **FE-B9** | 홈 지갑 nonSellable 반영 | `[ ]` | OT-3 일부 | 충전분(판매불가)과 판매가능 잔액이 홈/판매 CTA에 혼동되지 않음 |
| **FE-B10** | 거래소 금액 필터 | `[ ]` | EX-4 | min/max(또는 구간) UI → `listMarketSellOrders` 쿼리 반영 |
| **FE-B11** | 거래소 더 보기·페이지 | `[ ]` | EX-4 | size 고정 30 탈출. 「더 보기」또는 페이지로 추가 로드 |
| **FE-B12** | `SellOrderRow` 정리 | `[ ]` | — | 미사용 공용 행을 Market/Matching에 통합하거나 삭제. 중복 카드 1경로 |
| **FE-B13** | 상대 요약 컴포넌트 수렴 | `[ ]` | — | `UserSummary` ↔ `MarketSellerIdentity` 공통 조각 추출 또는 한쪽 위임 |

---

## 3. 블록별 상세

### FE-B1 — 홈 퀵액션 · 「고객센터」 ✅

- **파일:** `HomeQuickActions.tsx`, `useHomeScreen.ts`
- **제품 결정:** 4번째 칸 = **고객센터** (`support`). My 이탈 없음 → `openSupportContact` (FE-B6 안내 시트).
- **카피 (완료):** 구매 `상대에게 Coin을 사요` · 판매 `보유 Coin을 팔아요` · 거래소 `올라온 매도를 봐요` · 고객센터 `문의·도움을 받아요` + `IconHeadsetLine`
- **Done:** `[x]` 2026-12

### FE-B2 — 거래소 Sell 칩 UX ✅

- **파일:** `MarketSellEntryButton.tsx`, `useMarketScreen.ts`, `MarketActivity.tsx`, `copy.ts`
- **작업:** Buy/Sell `MarketModeChips` 제거 → outline **「Coin 판매하기」** CTA (`handleSellEntry` → `openSellEntry`). `MarketMode` 타입 삭제.
- **Done:** `[x]` 2026-12. 목록 토글 오해 없음.

### FE-B3 — Compose 활성 거래 가드 ✅

- **파일:** `useNewTradeBlocked.ts`, `useTradeComposeScreen.ts`, `useHomeScreen.ts`, `useMarketScreen.ts`
- **작업:** HTTP `hasBlockingTrade === false` 제거. 홈과 동일 소스(진행 주문·active trades·split) 공유. 제출/확인·거래소 자동찾기에 스낵바.
- **Done:** `[x]` 2026-12

### FE-B4 — 업체 연결 진입 (MC-4, 재정의) ✅

- **배경:** 홈 퀵액션 = 고객센터. 연결은 설정·My만.
- **완료:** My「연결된 업체」숏컷 · 설정 detail `제휴 업체 연결·해제` · PartnerLinks 헤더/빈 상태 CTA(`연결 코드로 업체 추가`) · `partners/copy.ts`
- **하지 않음:** 앱 내 CHARGE, 홈 사용처 복귀, 홈 배너(C)
- **Done:** `[x]` 2026-12 · MC-4 1차 완료

### FE-B5 — PIN 분실 (AC-3 reset) ✅

- **1차(설계 A):** 안내 전용 → **FE-B5b**에서 실플로우로 교체 완료.
- **Done:** `[x]` 2026-12

### FE-B5b — PIN 분실 재설정 API + FE ✅

- **API:** `POST /v1/auth/pin/reset/verify-identity` · `POST /v1/auth/pin/reset` (Bearer, 신원↔JWT userId, 세션 유지)
- **FE:** `verify` → `create` → `confirm` · 모듈 draft · TradeSettings `본인 확인 후 다시 만들어요`
- **파일:** Nest `auth.service`/`controller` · FE `auth.http`/`mock`/`api` · `useTransactionPinScreen` · `TransactionPinActivity`
- **후속:** rate limit · `SENSITIVE_LOCKED` 쿨다운
- **Done:** `[x]` 2026-12

### FE-B6 — 복구 CS (AC-4b) ✅

- **정책 (옵션 C):** 실 CS URL 없이 **안내 BottomSheet**. `VITE_SUPPORT_CONTACT_URL`이 있으면 `window.open`.
- **파일:** `openSupportContact.ts` · `supportContact.store.ts` · `SupportContactSheet` + Host · App 마운트
- **호출:** 홈 `home` · 복구 pin `account-recovery` · PIN reset `pin-reset` (`source` context, B7 `tradeId` 대비)
- **후속:** 실 카카오/mailto URL 채움 · FE-B7 거래 상세 배선
- **Done:** `[x]` 2026-12 · placeholder 시트 문서화

### FE-B7 — 문의하기 (TX-6) ✅

- **파일:** `useTransactionDetailScreen.ts`
- **완료:** 스낵바 「준비 중」 제거 → `openSupportContact({ source: 'transaction-detail', tradeId })`. 채널은 B6와 같다(`VITE_SUPPORT_CONTACT_URL` 또는 안내 시트).
- **Done:** `[x]` 2026-12

### FE-CS-MVP — 고객센터 허브 + 가이드 ✅

- **화면:** `Support`(`/support`) 허브 · `SupportGuide`(`/support/:topic`) 챗봇형 가이드
- **진입:** 홈 퀵액션 「고객센터」 · My 「기타 › 고객센터」. B6·B7 CTA는 시트로 바로 간다.
- **상세:** [`support.md`](../domains/support.md) §0 구현 파일 맵·UI 원칙
- **Done:** `[x]` 2026-12

### FE-B8 — 권한 UI (MC-7) ✅

- **파일:** `mePermissions.store.ts`, `useNewTradeBlocked`, Home/Market/Compose, `PartnerLinkApprove`
- **작업:** `/auth/me` `permissions`를 스토어에 두고, false면 퀵액션 비활성 + Callout · Compose/거래소 스낵바 · 업체 연결 승인 비활성
- **API:** `getMe` `canTrade` = `assertP2pEligibleInTransaction`과 동일 (ACTIVE + ACTIVE 계좌 + 관리자 아님). 계좌 변경 심사 중에도 ACTIVE 계좌가 있으면 true
- **확인:** `VITE_USE_MOCK=true VITE_MOCK_CAN_TRADE=false`
- **하지 않음:** Embed
- **Done:** `[x]` 2026-12

### FE-B9 — 지갑 표시 (OT-3 일부)

- **파일:** `homeWallet.store.ts`, `homeWalletSync`, coins API 매핑, 판매 CTA
- **문제:** API는 sellable/nonSellable 등 구분, 홈은 available/locked만 → 충전분과 판매가능 혼동
- **작업:** 홈에 판매가능/전체(또는 잠금) 구분 표시. 판매 Compose는 sellable만
- **하지 않음:** `features/wallet/` 폴더 분리 전체(그건 OT-3 잔여)
- **Done:** 숫자가 원장 의미와 맞음. 카피 한 줄

### FE-B10 — 거래소 금액 필터 (EX-4)

- **파일:** `useMarketScreen.ts`, `market.api.ts`, Market UI
- **작업:** min/max(또는 프리셋) → 기존 쿼리 파라미터 전달. 빈 결과 상태
- **Done:** 필터 변경 시 목록이 서버 기준으로 바뀜

### FE-B11 — 거래소 페이지네이션 (EX-4)

- **파일:** 동일
- **작업:** `page`/`cursor` + 「더 보기」. B10과 필터 상태 유지
- **Done:** 30건 넘는 fixture에서 추가 로드 확인

### FE-B12 — SellOrderRow 정리

- **파일:** `orders/components/SellOrderList.tsx`, `SellOrderRow.tsx`, Market/Matching 카드
- **작업:** (1) 거래소·매칭이 공용 행을 쓰도록 통합 **또는** (2) 미사용 파일 삭제 + 주석/문서 정리
- **Done:** import 그래프에 죽은 “공용” 행 없음. 신뢰 줄(`formatTradeTrustLine`)은 유지

### FE-B13 — 상대 요약 수렴

- **파일:** `UserSummary`, `MarketSellerIdentity`
- **작업:** Avatar+닉+신뢰 라인 공통 프레젠테이션 추출
- **Done:** 두 화면이 공통 조각을 씀. 시각 회귀만 확인

---

## 4. 이 문서에 안 넣는 것 (의도적)

| 항목 | 이유 |
|------|------|
| TQ-2…3 settle · AD-* | API/Admin 트랙. backlog §10 |
| EX-6 호가 · OT-1 Store/Community · AC-6/7 패스키 | P2 |
| `features/merchant/` 앱 내 CHARGE | 에픽. B4는 진입만 |
| NT-9 실기기 QA | 코드 블록 아님. backlog NT-9 |
| IN-4 설치 이미지 | DOC/에셋. 별도 |
| QA-1…8 eslint/SEED | 품질 부채 병렬 트랙 |
| Split Compose↔HTTP 연결 · OT-2 위젯 고도화 | D23 정책·에픽. `SplitTradeDashboard`는 존재(`[~]`) |
| 인앱 CS 실채팅·Admin·하단 4탭·나머지 트리 | MVP 완료 후 후속. [`support.md`](../domains/support.md) §7 |

---

## 5. 새 세션 핸드오프

1. SoT는 **이 파일**. 체크 갱신은 블록 Done 시 `[x]` + [`backlog-checklist.md`](./backlog-checklist.md) §10 FE 줄 정리.  
2. 한 세션 = **한 블록**. B4처럼 옵션이 있으면 커밋/PR 본문에 A/B 선택 명시.  
3. 상담 진입은 `openSupportContact` 단일 경로. 고객센터 화면 진입은 `push('Support')`. 규칙은 [`support.md`](../domains/support.md) §2.  
4. 알림·SellOrderDetail 시트 규칙(N3)은 건드리지 말 것.  
5. 다음 작은 착수: **FE-B9**.

---

## 6. 체크 갱신 규칙

- 머지 후 해당 FE-B* 행 `[x]`. 부분만이면 `[~]` + 남은 Done 한 줄.  
- backlog의 MC-4 / TX-6 / EX-4 / AC-3 / AC-4b / MC-7 / OT-3 상태를 이 블록과 **같이** 맞춤.  
- §1 순서에서 완료분을 줄 밖으로 옮기거나 취소선.
