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
| 거래소 browse → Apply | 동작 | 금액 필터·더 보기 포함 (FE-B10·B11) |
| 아이디 찾기 · 비밀번호 재설정 · PIN 변경/분실 재설정 | 동작 | draft 유지. PIN reset = FE-B5b |
| 고객센터 허브 · 가이드 7주제 · 실채팅 | 동작 | 홈·My → `Support` → 가이드/`SupportChat`. API 실패 시 시트/URL 폴백 — [`support.md`](../domains/support.md) §7·§14.3 |
| 앱 내 충전/환전 | Embed 전용 | 연결 목록은 My·설정 (FE-B4) |
| Store·Community·패스키 | 플레이스홀더 | P2 (이 문서 밖) |

**Mock (`VITE_USE_MOCK=true`):** 로컬 P2P 데모만 E2E. 거래소 Apply·sellFlow·파트너 목록은 막히거나 비어 있음. 블록 작업은 기본적으로 **HTTP 모드** 기준으로 Done를 잡는다.

---

## 1. 권장 진행 순서 (한 줄씩)

```text
~~FE-B1~~ → ~~B2~~ → ~~B3~~ → ~~B4~~ → ~~B5~~ → ~~B5b~~ → ~~B6~~ → ~~B7~~ → ~~CS-MVP~~ → B8 → B9 → B10 → B11 → B12 → B13
```

- **B1–B13 · FE-CS-MVP · FE-CS-2 · API-CS · AD-CS · FE-CS-3 · FE-CS-4 · FE-CS-5**: 완료 (2026-12)
- **고객센터 후속**: migration 정합 · ops-summary/소켓 · 하단 탭 — [`support.md`](../domains/support.md) §14.4
- **통합 순서**: [`backlog-checklist.md`](./backlog-checklist.md) §10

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
| **FE-CS-3** | 소비자 실채팅 | `[x]` | API-CS | `SupportChat` · `openSupportContact` 실채팅 우선 · 5초 폴링 · 폴백 시트/URL (2026-12) |
| **FE-CS-4** | 메신저형 채팅 · 상담 사진 | `[x]` | API-CS | 공용 `shared/chat` 말풍선 묶기·날짜·시간·전송됨, 알약 입력창 · 고객센터 채팅 + 버튼·붙여넣기·끌어 놓기 사진 전송(API `POST …/images`, Admin 문의 화면 표시) · 분쟁 증빙 업로드 경로 연결 (2026-12-12) |
| **FE-CS-5** | 메신저형 QnA · 허브 상담 CTA 제거 | `[x]` | — | 가이드 선택지 SEED `List` 카드 · 빠른 버튼(상담원 연결·이전 질문·처음으로·상담 종료) · 턴 시각 · 종료 안내. 허브 하단 「상담원과 채팅하기」 제거 → 상담은 가이드 답에서만 (2026-12-12). 별점 평가는 넣지 않음(결정 2026-12-13) |
| **FE-B8** | `canTrade` / 환전 권한 UI | `[x]` | MC-7 | `mePermissions` + `useNewTradeBlocked` 권한 사유 · 홈 Callout · Compose/거래소/업체연결 (2026-12) |
| **FE-B9** | 홈 지갑 전체·sellable 표시 | `[x]` | OT-3 일부 | 히어로=전체 · 메타=판매 가능/거래 중 · 판매 Compose=sellable (2026-12) |
| **FE-B10** | 거래소 금액 필터 | `[x]` | EX-4 | 금액 프리셋 칩 → min/max 쿼리 (2026-12) |
| **FE-B11** | 거래소 더 보기·페이지 | `[x]` | EX-4 | page/size=20 + 「더 보기」·필터 유지 (2026-12) |
| **FE-B12** | `SellOrderRow` 정리 | `[x]` | — | matching 전용. marketplace 모드 제거 (2026-12) |
| **FE-B13** | 상대 요약 컴포넌트 수렴 | `[x]` | — | `CounterpartyIdentity` 공통 조각 (2026-12) |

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

### FE-CS-4 · FE-CS-5 — 메신저형 채팅·QnA ✅

- **파일:** `shared/chat/*`(`ChatBubble`·`groupChatMessages`·`pickChatImageFiles`), `SupportChatActivity`, `SupportGuideActivity`, `features/support/components/Guide*`
- **API:** `POST /v1/support/conversations/:id/images` (jpeg·png·webp 5MB, `support_messages.image_url`) · `POST /v1/disputes/:id/evidence` 라우트 연결(기존 404)
- **결정:** 상담원 연결은 QnA를 거쳐서만 — 허브 하단 CTA 없음. 진행 중 상담은 허브 「내 상담」
- **상세:** [`support.md`](../domains/support.md) §0 UI 원칙
- **Done:** `[x]` 2026-12-12

### FE-B8 — 권한 UI (MC-7) ✅

- **파일:** `mePermissions.store.ts`, `useNewTradeBlocked`, Home/Market/Compose, `PartnerLinkApprove`
- **작업:** `/auth/me` `permissions`를 스토어에 두고, false면 퀵액션 비활성 + Callout · Compose/거래소 스낵바 · 업체 연결 승인 비활성
- **API:** `getMe` `canTrade` = `assertP2pEligibleInTransaction`과 동일 (ACTIVE + ACTIVE 계좌 + 관리자 아님). 계좌 변경 심사 중에도 ACTIVE 계좌가 있으면 true
- **확인:** `VITE_USE_MOCK=true VITE_MOCK_CAN_TRADE=false`
- **하지 않음:** Embed
- **Done:** `[x]` 2026-12

### FE-B9 — 지갑 표시 (OT-3 일부) ✅

- **파일:** `homeWallet.store.ts`, `homeWalletSync`, `HomeBalanceCard`, `useTradeComposeScreen`
- **표현:** 히어로 = **전체 보유**. 메타 = 판매 가능 · 거래 중. 판매 Compose 한도 = `sellableCoin`
- **하지 않음:** `features/wallet/` 폴더 분리 (OT-3 잔여)
- **Done:** `[x]` 2026-12

### FE-B10 — 거래소 금액 필터 (EX-4) ✅

- **파일:** `MarketAmountFilterChips`, `amountFilter.ts`, `useMarketScreen`, mock `listMarketSellOrders`
- **작업:** 전체 / 10만 이하 / 10~30만 / 30~50만 / 50만 이상 → `minAmount`/`maxAmount`
- **Done:** `[x]` 2026-12

### FE-B11 — 거래소 페이지네이션 (EX-4) ✅

- **파일:** 동일. `MARKET_PAGE_SIZE=20` + 「더 보기」. 필터 변경 시 1페이지부터 재조회
- **Done:** `[x]` 2026-12

### FE-B12 — SellOrderRow 정리 ✅

- **결정:** matching만 `SellOrderList`/`SellOrderRow`. 거래소는 `MarketSellOrderList` 유지. marketplace 모드 제거
- **Done:** `[x]` 2026-12

### FE-B13 — 상대 요약 수렴 ✅

- **파일:** `shared/ui/CounterpartyIdentity.tsx` ← `UserSummary` · `MarketSellerIdentity`
- **Done:** `[x]` 2026-12

---

## 4. 이 문서에 안 넣는 것 (의도적)

| 항목 | 이유 |
|------|------|
| TQ-4 Lease · AD-* | API/Admin 트랙. backlog §10 · ~~TQ-2~~ · ~~TQ-3~~ |
| EX-6 호가 · OT-1 Store/Community · AC-6/7 패스키 | P2 |
| `features/merchant/` 앱 내 CHARGE | 에픽. B4는 진입만 |
| NT-9 실기기 QA | 코드 블록 아님. backlog NT-9 |
| IN-4 설치 이미지 | DOC/에셋. 별도 |
| QA-1…8 eslint/SEED | 품질 부채 병렬 트랙 |
| Split Compose↔HTTP 연결 · OT-2 위젯 고도화 | D23 정책·에픽. `SplitTradeDashboard`는 존재(`[~]`) |
| 인앱 CS 실채팅·Admin Inquiry·하단 4탭 | ~~API-CS~~ · ~~AD-CS~~ · ~~FE-CS-3~~ 완료. 후속: 소켓·하단 탭. [`support.md`](../domains/support.md) §14.4 |

---

## 5. 새 세션 핸드오프

1. SoT는 **이 파일**. 체크 갱신은 블록 Done 시 `[x]` + [`backlog-checklist.md`](./backlog-checklist.md) §10 FE 줄 정리.  
2. 한 세션 = **한 블록**. B4처럼 옵션이 있으면 커밋/PR 본문에 A/B 선택 명시.  
3. 상담 진입은 `openSupportContact` 단일 경로. 고객센터 화면 진입은 `push('Support')`. 규칙은 [`support.md`](../domains/support.md) §2.  
4. 알림·SellOrderDetail 시트 규칙(N3)은 건드리지 말 것.  
5. **다음:** AD-* / TQ-4 · CS migration/ops-summary/소켓 — [`backlog-checklist.md`](./backlog-checklist.md) §10.

---

## 6. 체크 갱신 규칙

- 머지 후 해당 FE-B* 행 `[x]`. 부분만이면 `[~]` + 남은 Done 한 줄.  
- backlog의 MC-4 / TX-6 / EX-4 / AC-3 / AC-4b / MC-7 / OT-3 상태를 이 블록과 **같이** 맞춤.  
- §1 순서에서 완료분을 줄 밖으로 옮기거나 취소선.
