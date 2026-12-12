# Brit 미비 작업 체크리스트

작성일: 2026-10-17  
갱신: 2026-12-10  
범위: `brit-front` + `brit-api` + `brit-admin` (코드·문서 기준)  
목적: 큰 틀 우선순위와 현재 단계 미비를 한눈에 본다. 진행되면 이 문서의 체크만 갱신한다.  
**다음 작업 큐:** [§10](#10-추천-진행-순서--다음-큐) · 알림 라우팅 SoT: [`docs/domains/notifications.md`](../domains/notifications.md) §3-2·§3-3.  
**소비자 FE 작은 블록 SoT:** [`fe-consumer-gaps.md`](./fe-consumer-gaps.md) (FE-B1…B13 · FE-CS-*)  
**고객센터 SoT:** [`support.md`](../domains/support.md) §7·§9–§15 (API-CS ✅ · AD-CS ✅ · FE-CS-3 ✅ · 후속 migration/소켓)  
**Admin 워크벤치 SoT:** [`brit-admin/docs/ops-workbench-backlog.md`](../../../brit-admin/docs/ops-workbench-backlog.md) (AD-* · AD-CS ✅)

범례

- `[ ]` 미착수 / 플레이스홀더
- `[~]` 부분 구현 (화면·API·문서 중 일부만)
- `[x]` 현재 범위에서 완료
- **FE** 프론트 / **API** 백엔드 / **DOC** 문서·가이드

---

## 0. 우선순위 한눈에

| 순위 | 큰 틀 | 한 줄 |
|------|--------|--------|
| 1 | **거래소** | 1차 browse·Apply 합류 완료. 금액 필터·페이지네이션은 후속 |
| 2 | **앱 설치 가이드** | 텍스트 설치 UX는 있음. OS별 시각 가이드·문서 정리가 남음 |
| 3 | **업체 연결** | 범용 **연결 모드** 확정(§5.0): 업체 회원 유지 + BRIT 팝업 인증·code만 반환. IdP/iframe은 비기본. Intent·D13은 후속 |

**최근 완료 (2026-11-25):** 알림 UX §6-1 · SEC-B1…B14 · **AC-1~4** · **NT-11** · **TQ-0** + Gate3 · **TQ-1** Postgres Int · **Admin ops 백로그**(AD-*).  
**최근 FE/CS (2026-12):** FE-B1–B13 · FE-CS-MVP/CS-2 · **API-CS** · **AD-CS** · **FE-CS-3** 실채팅 · **FE-CS-4·5** 메신저형 채팅·QnA·상담 사진 · **QA-9** 전환 중 탭 유실.  
**최근 업체 연동 (2026-12-10):** **MC-P10** 업체 도메인·연동 주소 이전 안전장치 · 요청 타임아웃 「확인 중」 · **QA-5** 완료 확인.  
**지금 메울 것 (우선순위):**  
1. **AD-*** — Admin 워크벤치 잔여 ([`ops-workbench-backlog.md`](../../../brit-admin/docs/ops-workbench-backlog.md)) · ~~TQ-2~~ · ~~TQ-3~~ 완료
2. ~~**TQ-4**~~ Worker Lease·멱등 · ~~**TQ-5**~~ Sandbox E2E 완료 (2026-12-10)
3. 로컬/배포 **support migration** 드리프트 정리 · ops-summary inquiry 카운트 · `/support` 소켓
4. **NT-9** · QA-2·3→1·4 · Production ON은 §8.9 체크리스트
**미룸:** 패스키(P2), EX-6 호가, Store/Community, 앱 내 CHARGE, 고객센터 하단 탭.

---

## 1. 큰 틀 — 거래소

매칭(Browse/Select·판매 수락)은 있다. 사용자가 “지금 시장에 Coin이 얼마나 나와 있는지”를 **거래소 화면**에서 보는 흐름이 없다.

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| EX-1 | 홈 「거래소」진입 | `[x]` | FE | 퀵액션 → `Market` Activity | — |
| EX-2 | 마켓 요약 API | `[x]` | API | `GET /v1/market/summary` (주문 수·총 Coin) | — |
| EX-3 | 공개 매도 목록 API | `[x]` | API | `seller` 통계(거래·완료율·분쟁·신규) 포함 | 정렬 쿼리·min/max는 후속 |
| EX-4 | 거래소 화면 | `[x]` | FE | 카드·정렬·Apply·판매 CTA·**금액 필터·더 보기**(FE-B10·B11) | viewer 배지는 후속 |
| EX-5 | 매칭 vs 마켓 분리 | `[x]` | DOC/FE | 거래소 카피·Market API / candidates 분리 | — |
| EX-6 | 양측 호가/depth | `[ ]` | API/FE | 없음 (Phase 2 개념) | 이번 큰 틀 밖. 필요 시 별도 |

**완료 기준 (1차):** 홈 → 거래소에서 `availableCoinAmount`와 공개 매도 목록을 볼 수 있다. 매칭 대기의 후보 리스트와 혼동되지 않는다.

관련: `brit-api/.../market/`, `brit-front/.../HomeQuickActions.tsx`, `SellOrderList.tsx`, `brit-api/docs/p0/p0-4-orders.md`

---

## 2. 큰 틀 — 앱 설치 가이드 (Android / iOS)

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| IN-1 | beforeinstallprompt / 배너 | `[x]` | FE | `HomeInstallBanner`, `usePwaInstallPrompt` | — |
| IN-2 | OS별 텍스트 가이드 시트 | `[x]` | FE | `InstallGuideBottomSheet` (iOS/Android/in-app/desktop) | — |
| IN-3 | 아이콘·manifest | `[x]` | FE | `public/app-icons/`, VitePWA | — |
| IN-4 | 스크린샷·단계 이미지 가이드 | `[ ]` | FE/DOC | 텍스트만 | OS별 캡처 + 시트/도움말 페이지 |
| IN-5 | 설치 가이드 문서 | `[x]` | DOC | `docs/pwa.md` → `features/pwa/` | Android·iOS 절 시각 자료는 IN-4 |
| IN-6 | iOS Chrome → Safari 안내 | `[~]` | FE/DOC | 카피에만 언급 | 설치 불가 시나리오 UX 강화 |
| IN-7 | 데스크톱 패널 가이드 | `[x]` | FE | `DesktopSidePanel` | 시각 자료만 보강 가능 |

**완료 기준 (1차):** Android·iOS 각각 “설치하는 방법”을 이미지 단계로 볼 수 있고, `docs/pwa.md`가 실제 코드 경로와 일치한다.

관련: `src/features/pwa/`, `docs/pwa.md`

---

## 3. 큰 틀 — 업체 연결 · SDK · 파트너 페이지

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| MC-1 | Partner ERD·온보딩 정책 | `[x]` | DOC | `p0-partner-admin-onboarding.md`, ERD §6 확정 | — |
| MC-1b | 업체 등록·담당자 Admin | `[x]` | API/Admin | `PartnersModule` + `/partners` 화면 | — |
| MC-1c | Client 발급 | `[x]` | API/Admin/Partner | Admin 발급·회전·폐기 + 포털 「연동」 Sandbox 셀프 발급·재발급 (OWNER) | Production 발급 요청 흐름 |
| MC-1d | 수수료 정책·포털 골격 | `[x]` | API/Admin/Partner | exchanges/fees 스키마 + `/partner/*` + `brit-partner` | CHARGE 연동 시 실데이터 |
| MC-2 | CHARGE / REDEEM API | `[~]` | API | B4/B5 · Gate · TQ-1…**TQ-5** (Sandbox E2E T5) | 실브라우저 Embed·샘플 샵 수동 QA · Production ON은 §8.9 후 |
| MC-3 | Merchant 프론트 feature | `[~]` | FE | Embed PIN → `PAYMENT_PROCESSING` 표시(B4-1/2). 수수료 미표시. `features/merchant/` 없음 | 앱 내 사용처/내역 보강 |
| MC-4 | 홈 「사용처」→ 재정의 | `[x]` | FE | 홈=고객센터. 연결=**My·설정 → PartnerLinks**(FE-B4: 숏컷·카피·빈 CTA) | 앱 내 CHARGE·홈 사용처 복귀 금지 |
| MC-5 | 업체 SDK + 설치 가이드 | `[x]` | DOC/Sample | `@brit/sdk` ESM+IIFE · 샘플 · README · **§6.5 최종 DX 문서(D25)** | 패키지를 `openCharge`/`openRedeem`로 수렴 · npm/CDN 게시는 후속 |
| MC-6 | 업체 파트너 페이지 | `[~]` | FE | `brit-partner` 대시보드·수수료·전환·연동 키·`setup` | Production 발급 요청 등 |
| MC-7 | `canUsePartnerExchange` | `[x]` | FE/API | `getMe` 권한 = 주문 가드 · FE-B8 UI 가드 (2026-12) | — |
| MC-P0 | MVP 직후 보완 블록 문서화 | `[x]` | DOC | 본 표·`merchant.md` §18 | — |
| MC-P1 | 전환 안전성 | `[x]` | API | ACTIVE 재검사 + 멱등 user/link 일치 | — |
| MC-P2 | 온보딩 readiness | `[x]` | API/Admin/Partner | dashboard `setup` | — |
| MC-P3 | D13 판매가능 비대칭 | `[ ]` | DOC/API | CHARGE=nonSellable, REDEEM=sellable | **보류**. §12.5 |
| MC-P4 | “일치”·최소 SDK 계약 | `[x]` | DOC | §5.0 세션 바인딩 ≠ login_id 일치 | — |
| MC-P5 | `@brit/sdk` 패키지 | `[x]` | FE/DOC | `brit-sdk/` · ESM+IIFE · 샘플 연동 · README(npm/script) | npm publish·CDN는 후속 |
| MC-P6 | 샘플 업체 로그인 UX | `[ ]` | Sample | 데모 키 자유입력 | 회원 선택/안내(선택). 모델 변경 없음 |
| MC-P7 | 연결 OTP 페어링(레거시) | `[x]` | — | **superseded by MC-P9** (P9-7 제거) | — |
| MC-P8 | 연결 보안 완화 | `[ ]` | API/FE | 없음 | 샵 재인증 등(선택). MC-P9/B2와 조율 |
| MC-P9 | BRIT 클라이언트 승인 | `[x]` | API/FE/Sample | P9-1…7 완료 (claim·Embed·승인 UI·SSE·알림·배너·레거시 제거) | **선택:** P9-8 웹 푸시 |
| MC-P10 | 업체 도메인·연동 주소 이전 안전장치 | `[x]` | API/Admin/Partner/FE/SDK | 2026-12-10. Client 수정 `changeSummary` · 대기 Webhook 새 주소로 이동·URL 삭제 시 SKIPPED · 재전송은 현재 URL · 서명 키 24h 유예(Previous 헤더) · Webhook 리다이렉트 거부·전송 직전 URL 재검사 · 알림 테스트(관리자·포털) · `webhook_enabled_at` 이후만 백필 · 전환 전 점검 `GET …/in-flight` · 운영 env 부팅 검사 · 3개 FE 15초 타임아웃(`REQUEST_TIMEOUT` → 재조회·「확인 중」) · SDK `intentId` · 포털 도메인 확인. 런북 [`runbook-partner-endpoint-migration.md`](../../../brit-admin/docs/runbook-partner-endpoint-migration.md) | 타임아웃 실브라우저 확인 · in-flight 통합 테스트 |

**완료 기준 (1차 온보딩):** 관리자가 업체 등록·담당자 연결까지 한다.  
**완료 기준 (1차 문서·제품 CHARGE):** 업체가 Brit에 붙는 순서와 CHARGE/REDEEM 원장 1건.  
**완료 기준 (연결 계약):** MC-P4 + §5.2.1(MC-P9 P9-1…7)/§5.2.2 정책.  
**다음 구현 후보:** **AD-*** (`merchant.md` §18.2). ~~TQ-1~~ · ~~TQ-2~~ · ~~TQ-3~~ · ~~TQ-4~~ · ~~TQ-5~~ 완료.  
**파트너 DX SoT:** `docs/domains/merchant.md` §6.5 · D25.  
**사업·장부 기준:** `docs/architecture/brit-ecosystem-v1.md` (D19–D24는 확정 전 구현 금지. B4 CHARGE와 병행 문서만).

관련: `docs/roadmap/partner-onboarding-policy.md`, `docs/domains/merchant.md` (§6.5), `brit-api/docs/p0/p0-partner-admin-onboarding.md`, `brit_erd_v4_mvp_45_tables.md` §6

---

## 4. 현재 단계 — 계정·보안

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| AC-1 | 비밀번호 변경 UI | `[x]` | API/FE | `POST /v1/auth/password` + ChangePassword 연동 · 다른 기기 세션 종료 | — |
| AC-2 | 계좌 변경 UI | `[~]` | API/FE/Admin | 사용자 FE + Admin 큐/상세/KPI(**AD-1**) 완료 · **알림은 AD-8** | TradeSettings 배지 후속 · 알림 AD-8 |
| AC-3 | 거래 PIN 변경/재설정 | `[x]` | API/FE | change ✅ · reset Nest+FE **FE-B5b ✅** | rate limit·SENSITIVE는 후속 |
| AC-4 | 아이디 찾기 | `[x]` | API/FE | `POST /v1/auth/find-login-id` · 마스킹 ID · draft 유지 | rate limit은 후속 |
| AC-4b | 비밀번호 재설정 | `[~]` | FE/API | 단계별 API + draft/`lockedUntil` · CS 안내 시트 **FE-B6 ✅** | DB `sensitive_actions_locked_until` 후속 · 실 CS URL 후속 |
| AC-5 | AccountSettings 로그아웃 | `[x]` | FE | logout / logout-all 연결 | — |
| AC-5b | 로그인 기기 목록 | `[x]` | API/FE | `GET/DELETE /v1/me/sessions` · SecuritySettings | IP·UA·개별/다른 기기 종료 |
| AC-5c | 설정 허브 IA | `[x]` | FE | 허브 → 보안/거래/업체/알림 분리 | TradeSettings 신설, `/my/security`·`/my/notifications` |
| AC-6 | 패스키 로그인 | `[ ]` | FE/API | `PASSKEY_LOGIN_ENABLED=false`, mock | WebAuthn 등록·로그인 (P2) |
| AC-7 | 패스키 관리 | `[~]` | FE | SecuritySettings UI 골격 | Nest `user_passkeys` + API |

관련: `ACCOUNT_ACTION_NOT_READY_MESSAGE`, `docs/domains/auth.md`, `brit-api/docs/p0/p0-1-auth.md`

---

## 5. 현재 단계 — 거래내역 실연동

완료: 2026-11-07 (TX-1~5). 날짜 기준은 끝난 시각, 기본 보기는 목록.

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| TX-1 | 통합 내역 API | `[x]` | API | `GET /v1/me/transactions` — trades·coin_purchases·partner_exchanges·관리자 조정을 서버 `UNION ALL`로 합침. keyset 커서 | — |
| TX-2 | 월/일 Coin 집계 API | `[x]` | API | `GET /v1/me/transactions/summary` — `inflow`/`outflow`/`net`(완료 건)·`count`·`openCount`·`byKind`·`byDay` (KST) | — |
| TX-3 | history P2P 필터 | `[x]` | API | 통합 API의 `type`/`status` 필터로 대체. `coins/history`는 원장 조회용으로 유지 | — |
| TX-4 | FE mock 제거 | `[x]` | FE | API 연동 + 로딩/오류/빈 상태·더 보기. mock은 `VITE_USE_MOCK`에서만 | — |
| TX-5 | 상세 보조 필드 | `[x]` | API/FE | 상대(마스킹)·은행/계좌(마스킹)·포인트·환율·진행 기록 `timeline` | — |
| TX-6 | 문의하기 | `[x]` | FE | **FE-B7** → 가이드 · **FE-CS-3** `openSupportContact` 실채팅 (폴백 시트/URL) | [`support.md`](../domains/support.md) §14.3 |
| TX-7 | 화면 실검증 | `[~]` | FE | 2026-11-07 브라우저: 10·11월 데이터, 취소 행 취소선, 유형 칩, 목록↔달력, 날짜 선택→그 날 목록·해제, 상세 진행 기록, 분석, 월 화살표 | 「더 보기」는 한 달 30건 넘는 데이터가 없어 화면 미확인(API 2페이지는 확인). 충전·환전 행은 데이터 없음 |

관련: `features/transactions/`, `docs/domains/transactions.md`, `brit-api/docs/p0/p0-transactions.md`

---

## 6. 현재 단계 — 알림

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| NT-1 | 인박스 목록·읽음 | `[x]` | FE/API | list / mark read / read-all | — |
| NT-2 | 보관(archive) UI | `[x]` | FE | 행 「⋯」 → 확인 시트 → 보관 + snackbar, 건수 재조회 | 스와이프 삭제는 보류(2026-11-07): SEED에 스와이프 행 컴포넌트가 없어 직접 구현 필요 |
| NT-3 | 페이지네이션 | `[x]` | FE/API | 20건씩 「더 보기」 + `filter` 쿼리 | 무한 스크롤은 필요 시 |
| NT-4 | SSE 다중 인스턴스 | `[~]` | API | 단일 인스턴스 P1 | Redis pub/sub (P2) |
| NT-5 | Push 문서 정합 | `[x]` | DOC | `p0-notifications.md` 추가. `p0-5b`·`p0-6`·README의 “M7 stub” 문구 정리, m1-m4 지시서는 작성 시점 문서임을 명시 | — |
| NT-6 | 알림 센터 UX | `[x]` | FE | 날짜 묶음·아이콘·필터(전체/안 읽음/확인 필요)·처리 상태·빈 상태·모두 읽음·보관 | 문구 보강은 NT-10 |
| NT-7 | 알림 화면 실검증 | `[x]` | FE | 2026-11-07 브라우저 확인: 목록·필터 3종·빈 상태·더 보기(날짜 묶음 이어짐)·보관 시트 열기/닫기·탭→읽음+딥링크·헤더 뒤로/브라우저 뒤로 복귀 후 재조회. 「⋯」가 행 버튼 `::after`에 가려지던 문제 수정 | 「보관하기」 실제 실행은 데이터 보존을 위해 미실행 |
| NT-8 | 양쪽 알림 기존 데이터 | `[x]` | API | **백필 안 함 (결정 2026-11-07).** 수정 전 양쪽 알림은 한쪽 수신자만 있다. 지난 알림을 소급 발송하면 오래된 알림이 「새 알림」으로 뜨고, 거래 상태는 거래 화면에서 확인 가능 | 운영 데이터 이관 시 재검토 |
| NT-9 | 전환 중 화면 이동 실검증 | `[~]` | FE | 알림→거래→뒤 확인. QA표는 `notifications.md` §3-3 | MatchingWaiting(5·6) 실기기 미실행 시 `[~]` 유지 |
| NT-10 | 알림 문구·메타 보강 | `[x]` | API | 구매 신청·수락·취소 본문을 다음 행동 위주로 변경(「시간 안에 수락하면 거래가 시작돼요」 등). 문구는 수신자별로 저장되므로 이전 알림은 예전 문구 그대로 | — |
| NT-11 | 알림 설정 2층 UI | `[x]` | FE/API | Brit 알림(`user_notification_preferences` · GET/PATCH · outbox SKIPPED) + 이 기기 구독 분리 | 기기 목록 UI |

관련: `features/notifications/`, `brit-api/.../notifications/`, `docs/domains/notifications.md`, `brit-api/docs/p0/p0-notifications.md`

---

## 6-1. 알림·딥링크 UI/UX (상태 인지 라우팅)

완료: 2026-11-25.  
알림 탭이 **발송 시점 deepLink만** 따라가면 종료·만료 건도 진행 중 화면으로 가던 문제를 type×actionState 라우팅으로 고쳤다.  
라우팅 SoT: [`docs/domains/notifications.md`](../domains/notifications.md) §3-2 · 스택 QA: §3-3.

| ID | 항목 | 상태 | 범위 | 핵심 구현 |
|----|------|------|------|-----------|
| UX-N1 | 종료 거래 → 거래내역 상세 | `[x]` | API/FE | `/transactions/detail/trade-{id}` + FE type 호환 |
| UX-N2 | 만료 업체연결 → 종료 화면 | `[x]` | FE | sessionId 실패 시 PIN 없이 `done` · DONE → PartnerLinks |
| UX-N3 | 구매신청·SellOrderDetail 시트 | `[x]` | FE | SellOrderDetail에서 자동 open 억제 · `sheetExplicitOpen` |
| UX-N4 | type×actionState 라우팅 | `[x]` | FE | `resolveNotificationDestination` · Inbox/푸시 통일 · none 스낵바 |
| UX-N4b | 구매신청 DONE · 허브 보강 | `[x]` | FE | `enrichSellRequestDestination` (404 스낵바 · IN_PROGRESS→Trade) |
| UX-N5 | 취소·만료·분쟁종료 deepLink | `[x]` | API/FE | N1과 동일 |
| UX-N6 | deepLink 정규화 | `[x]` | FE | `parseDeepLinkParts` |
| UX-N7 | 알림→화면 스택 체감 | `[x]` | FE/DOC | §3-3 QA표. NC `replace` 금지 |
| UX-N8 | 배너 vs Inbox | `[x]` | DOC/FE | 배너도 resolve · 홈 시트 vs Inbox(N3) 문서화 |

**코드 진입점:** `features/notifications/utils/resolveNotificationDestination.ts` · `enrichSellRequestDestination.ts` · `navigateDestination.ts` · `GlobalActiveTradeBanner` · `GlobalSheetHost`.  
**잔여(알림):** NT-9 MatchingWaiting 실기기 QA · (선택) N4b 2차 SellOrderDto.`tradeId` → 종료 허브에서 TransactionDetail · 기기 목록 UI.

---

## 7. 머니 플로우 하드닝 (보안·자금)

SoT: [`brit-api/docs/p0/security-money-flow-hardening.md`](../../../brit-api/docs/p0/security-money-flow-hardening.md). 작은 블록(B1…)으로만 진행. 상세·Done 기준은 그쪽.

| ID | 항목 | 상태 | 범위 | 한 줄 |
|----|------|------|------|--------|
| SEC-B1 | 레거시 `POST /match` 차단 | `[x]` | API | `MATCH_ENDPOINT_RETIRED` (410) |
| SEC-B2 | 쌍방취소 중 confirm 차단 | `[x]` | API | `TRADE_CANNOT_CONFIRM_DURING_CANCELLATION` |
| SEC-B3 | Intent authorize 원자 전이 | `[x]` | API | 조건부 UPDATE + hold 재시도 |
| SEC-B4 | Embed Intent 소유권 | `[x]` | API | get/status/cancel 링크 강제 |
| SEC-B5 | Production URL SSRF 가드 | `[x]` | API | 169.254·메타데이터·CGNAT |
| SEC-B6 | CANCELLED Sell release 부활 방지 | `[x]` | API | accept 가드 + 지갑 unlock |
| SEC-B7 | rematchCount 증가 | `[x]` | API | maxRematchCount 실효 |
| SEC-B8 | Apply origin 서버 결정 | `[x]` | API | body.origin 무시 |
| SEC-B9 | 동시 Buy 상한 | `[x]` | API | `ACTIVE_BUY_ORDER_EXISTS` |
| SEC-B10 | 분쟁 증빙 authz 순서 | `[x]` | API | 저장 전 당사자 검사 |
| SEC-B11 | sample 세션·레거시 charge | `[x]` | Sample | Bearer + 410 |
| SEC-B12 | selectMatch 본문 삭제 | `[x]` | API | p0-5 Apply 중심. `/match` 410 유지 |
| SEC-B13 | Embed 계정 확인 게이트 | `[x]` | FE | `useEmbedAccountConfirmation` (R12 스토리지 공유는 잔존) |
| SEC-B14 | 입금 명예 시스템 정책 | `[x]` | DOC | `trade-payment-honor-system.md` |

---

## 8. 기타 남은 제품 갭

| ID | 항목 | 상태 | 메모 |
|----|------|------|------|
| OT-1 | Store / Community | `[ ]` | 플레이스홀더 “준비 중” (P2) |
| OT-2 | Split 진행률 UI | `[~]` | `SplitTradeDashboard` 존재. Compose↔HTTP 분할 등록·고도화는 D23/에픽. FE-B* 밖 |
| OT-3 | trade→home wallet 결합 | `[~]` | 표시 정합 **FE-B9 완료**. `features/wallet/` 폴더 분리는 잔여 |
| OT-4 | 분쟁 당사자 증빙 HTTP | `[~]` | 서비스 있음, 사용자 controller 미노출(관리자만) |
| OT-5 | seller-accept 문서 | `[x]` | `trade-seller-accept-flow.md` 헤더를 Apply/Accept 구현 상태로 맞춤 |

---

## 9. 코드 품질 경고 (기존 부채)

2026-11-07 기준 측정. 대부분 이번 작업 이전부터 있던 항목이다. 새 코드는 이 경고를 늘리지 않는다.

| ID | 항목 | 상태 | 범위 | 현재 | 해야 할 일 |
|----|------|------|------|------|------------|
| QA-1 | FE eslint 오류 | `[ ]` | FE | `eslint src` 90 errors · 3 warnings. `react-hooks/refs` 33, `set-state-in-effect` 27, `no-empty-object-type` 17, `only-export-components` 6, `no-unused-vars` 5, 기타 5 | 파일 단위로 정리. 우선 `useHomeViewModel`·`useMyScreen`(effect 안 setState), `mockNotificationSource`·`sseNotificationSource`(미사용 변수) |
| QA-2 | FE prettier 설정 없음 | `[ ]` | FE | `.prettierrc` 없음 → 기본값(큰따옴표·세미콜론)과 실제 스타일이 달라 `prettier --check`가 무의미 | 현재 스타일(작은따옴표·세미콜론 없음)로 설정 추가 후 포맷 기준 확정 |
| QA-3 | API prettier 불일치 | `[ ]` | API | 113개 파일 `prettier/prettier` 316건 (`trade.service`·`matching.service`·`notification.service` 등 큰 파일) | 기능 변경과 섞지 않고 포맷 전용 커밋으로 일괄 정리 |
| QA-4 | API eslint 타입 규칙 | `[ ]` | API | `require-await` 132, `no-unsafe-*` 60, `no-unsafe-enum-comparison` 12, `no-unused-vars` 11, `no-unnecessary-type-assertion` 10, `no-base-to-string` 8 | 규칙별로 나눠 정리. `require-await`는 규칙 완화 여부부터 결정 |
| QA-5 | API spec 타입 오류 | `[x]` | API | brit-api `8d7e6f2`에서 spec mock 타입 오류 19건 수정. 2026-12-10 `tsc --noEmit -p tsconfig.json` 통과 확인 | — |
| QA-6 | history-sync 내부 형식 의존 | `[~]` | FE | `backGuard`가 `@stackflow/plugin-history-sync` 1.11.x의 history state 형식을 직접 읽음 (코드·`docs/stackflow/README.md`에 메모) | 업그레이드 시 형식 재확인 또는 버전 고정 |
| QA-7 | Stackflow 플러그인 정리 | `[ ]` | FE | `navigationSchedulerPlugin`과 `stackSnapshotPlugin`이 비슷한 전환 상태를 각각 추적 | 동작 검증 후 합칠지 결정 (선택) |
| QA-9 | 전환 중 탭 유실 (헤더 뒤로·목록) | `[x]` | FE | 2026-12-13. SEED `AppScreen`이 전환(~300ms) 동안 touch를 `preventDefault`해 터치 기기에서 click이 안 생겼고, 퇴장 중 화면의 dim이 이전 화면을 덮었다. `transitionTapRecovery`(막힌 탭만 `click()` 1회) + 퇴장 화면 `pointer-events: none`. 브라우저 측정: 열리는 중 목록 0/12→12/12 · 뒤로 직후 목록 0/12→12/12 · 헤더 뒤로 35/35 (터치·마우스). `docs/stackflow/README.md` | 실기기(iOS·Android) 확인 — NT-9와 함께 |
| QA-8 | SEED 메이저 업그레이드 | `[ ]` | FE | 설치 `react` 1.2.12 · `css` 1.2.14 · `stackflow` 1.1.25 / 최신(2026-11-05) `react`·`css` 3.2.0 · `stackflow` 2.1.0. 사용 범위: `@seed-design/react` 152파일, snippet(`seed-design/ui` 30개) 128파일, `.seed-*` 클래스 덮어쓰기 CSS 6파일, `toss-theme.css` 토큰 21개 | 기능 작업과 분리한 브랜치에서: 패키지 → snippet 재설치(직접 고친 부분 병합) → `Badge` snippet 전환(13파일)·`Chip.Root`→`Chip.Button` → `bg.layer-fill` 등 제거 토큰 교체 → BottomSheet 자동 포커스·AppScreen 포커스 변경 실검증. 이후 직접 만든 `shared/ui/WheelPicker`(거래내역 월 선택)를 SEED `WheelPicker`(2.2+)로 바꿀지 검토 |

---

## 9b. Admin 운영 워크벤치 (AD-*)

SoT(화면 와이어·API 초안·완료 기준): [`brit-admin/docs/ops-workbench-backlog.md`](../../../brit-admin/docs/ops-workbench-backlog.md).  
요지: API 대비 **계좌 변경 승인 UI·업체 Exchange/정산·매칭 대시보드·실시간 알림**이 비어 있음. Inbox/User360처럼 워크벤치로 모은다.

| ID | 항목 | 상태 | 우선 | 범위 | 한 줄 |
|----|------|------|------|------|--------|
| AD-1 | 계좌 변경 Admin 완결 | `[x]` | P0 | API/Admin | 큐·상세·KPI·snapshot 분리 완료 · 알림은 AD-8 |
| AD-2 | ops-summary · HeaderMetrics 확장 | `[x]` | P0 | API/Admin | 계좌대기·대사대기 등 큐 KPI |
| AD-3 | 업체 Exchange 목록 탭 | `[x]` | P0 | API/Admin | `listExchanges` Admin 노출 |
| AD-4 | 사용자–업체 연결 실연동 | `[x]` | P0 | API/Admin | 양측 GET·탭/위젯 완료 · 생성/해제 UI 후속 |
| AD-5 | 운영 홈 대시보드 | `[x]` | P1 | API/Admin | **대체 완료(2026-12-10 확인):** 역할별 홈(`/dashboard/partners` · `/workbench`) + 회원 대시보드 KPI·실시간 + Workbench 큐. `ops-dashboard` API는 만들지 않음 · 권한: 화면·API 모두 리더·SYS_ADMIN(2026-12-10 재확인, 불일치 없음) |
| AD-6 | 전역 업체 현황 | `[x]` | P1 | API/Admin | **대체 완료(2026-12-10 확인):** 업체 대시보드(오늘 전환·미정산·대사 대기 순위). **Job 이상은 AD-8로 이관** · `ops-metrics` API는 만들지 않음 |
| AD-7 | Fee Accrual 목록·정산 | `[x]` | P1 | API/Admin | **A 목록(2026-12-10)** `GET /admin/partners/:id/fee-accruals` + 「수수료 내역」 탭 · **B 정산(2026-12-11)** 업체 정산 정책(수수료 정책 정산 필드 이관·제거) · 기간 정산서(당기/이월) · 입금(USDT·계좌이체) 등록·배분(부분·일괄·초과) · 무효·취소는 SYS_ADMIN · 「정산」 탭·정산서 상세 · 대시보드 받을 돈 재구성. **후속:** 포털 정산 화면 · 체인/은행 API 연동 |
| AD-8 | 알림 이벤트·deep-link | `[x]` | P1 | API/Admin | 계좌·대사 deep-link·이벤트 · **지급 작업 이상**(2026-12-10): 알림 `PARTNER_EXCHANGE_JOB_ABNORMAL`(종류 불일치 · 예외 반복, 거래당 1건) + 업체 대시보드 ⑨ `GET …/partners/jobs` |
| AD-9 | 라이브 매칭·거래 보드 | `[ ]` | P2 | API/Admin | 폴링→WS |
| AD-10 | 업체 자산·게이트 UI | `[ ]` | P2 | Admin | assets·환경·플래그 표시 |
| AD-11 | Admin 공통 realtime | `[ ]` | P2 | API/Admin | 분쟁 외 채널 |
| AD-12 | Macros/Tags/Roles | `[~]` | P2 | Admin | 샘플 명시 완료(네비·DataNotice) · 실연동 후순위 |
| **AD-CS** | 일반 CS Inquiry Conversation | `[x]` | Phase4 | API/Admin | Workbench `type=inquiry` 완료(2026-12) · ops-summary·소켓 후속 |

상태는 Admin 백로그 원본 기준으로 맞춤 (2026-12-10).  
**권장 순서:** AD-1 → AD-2 → AD-3 → AD-4 → AD-5… (상세 의존은 SoT §7). TQ-2/3과 병행 가능. 고객센터 ~~API-CS → AD-CS → FE-CS-3~~ 완료 · 후속 §14.4.

---

## 10. 추천 진행 순서 · 다음 큐

갱신: 2026-12-13. 새 세션은 **트랙을 고른 뒤** 해당 큐의 맨 위부터 잡는다.

### 지금 상태 (2026-12-10)

| 영역 | 상태 | SoT |
|------|------|-----|
| 소비자 FE-B* · CS 가이드 | ✅ | [`fe-consumer-gaps.md`](./fe-consumer-gaps.md) |
| API-CS (`support_conversations`) | ✅ 코드 · ⚠️ 로컬 migration 드리프트 | [`support.md`](../domains/support.md) §14.1 |
| AD-CS Inquiry Workbench | ✅ | [`ops-workbench-backlog.md`](../../../brit-admin/docs/ops-workbench-backlog.md) AD-CS · [`ops-phase2-ux-design.md`](../../../brit-admin/docs/ops-phase2-ux-design.md) §9 |
| **FE-CS-3** 소비자 실채팅 | ✅ | [`support.md`](../domains/support.md) §14.3 |
| FE-CS-4·5 메신저형 채팅·QnA · 상담 사진 | ✅ 2026-12-12 | [`fe-consumer-gaps.md`](./fe-consumer-gaps.md) §2 |
| QA-9 전환 중 탭 유실 | ✅ 2026-12-13 | [`stackflow/README.md`](../stackflow/README.md) 전환 중 이동 |
| ~~TQ-2~~ settle 복구 | ✅ | [`merchant.md`](../domains/merchant.md) §18.2.7 |
| ~~TQ-3~~ Ops/게이트 | ✅ | [`merchant.md`](../domains/merchant.md) §18.2.8 |
| MC-P10 업체 연동 주소 이전 안전장치 | ✅ | [`p0-partner-admin-onboarding.md`](../../../brit-api/docs/p0/p0-partner-admin-onboarding.md) §3 · 런북 [`runbook-partner-endpoint-migration.md`](../../../brit-admin/docs/runbook-partner-endpoint-migration.md) |
| ~~TQ-4~~ Worker Lease·멱등 | ✅ | [`merchant.md`](../domains/merchant.md) §18.2.9 |
| ~~TQ-5~~ Sandbox E2E | ✅ | [`merchant.md`](../domains/merchant.md) §18.2.10 |
| AD-* 잔여 · QA | **다음** / 병행 | 이 파일 §10 · Admin 백로그 |

### 통합 진행 순서

한 번에 하나씩 닫는다. 완료하면 줄에 취소선을 긋는다.

```text
~~FE-B8…B13~~ · ~~FE-CS-2~~ · ~~API-CS~~ · ~~AD-CS~~ · ~~FE-CS-3~~ · ~~TQ-2~~ · ~~TQ-3~~ · ~~MC-P10~~ · ~~QA-5~~ · ~~TQ-4~~ · ~~TQ-5~~ · ~~FE-CS-4·5~~ · ~~QA-9~~
다음 (트랙 A)     포털 정산 화면(AD-7 후속) · ~~AD-7 A 목록~~ · ~~AD-7 B 정산~~ · ~~AD-5·6 확인~~ · ~~AD-8~~
후속 (CS)         migration 정리 · ops-summary inquiry · /support 소켓 · (선택) 하단 탭
틈틈이 (QA)       QA-2·3 → QA-1·4 · NT-9
```

- **FE-CS-3 Done 요약:** 가이드/`chat` → `SupportChat` (5초 폴링; 허브 하단 CTA는 FE-CS-5에서 제거). Admin Inquiry에 `topic`/`leafId`/`tradeId`/`source`. 시트/URL은 API 실패·미로그인 폴백.
- **TQ-2 Done 요약:** 외부 SUCCEEDED + settle 내부 throw → FAILED/unlock 금지 · 예약·MS locked 유지 · 재시도 COMPLETED (T2-a/b Int).
- **TQ-3 Done 요약:** Intent Production ON · Ops Attempt 선기록/skip/Gate3 · STATUS · HMAC Contract Unit.
- **migration 메모:** 로컬 DB는 `synchronize: true`로 테이블이 먼저 생긴 채 `migrations` 이력이 뒤처질 수 있다. `migration:run`이 `already exists`면 스키마·이력 정합 후 support만 적용. ([`support.md`](../domains/support.md) §14.1)

### 이미 닫힌 큰 덩어리

```text
거래소 1차 EX-1~5 · 머니 SEC-B1~B14 · 거래내역 TX-1~5
알림 Inbox NT-1~3·5~8·10 · NT-11 preference · 딥링크 UX-N1~N8·N4b
설정 허브 AC-5c · 세션 AC-5b · AC-1~4 · MC-P9 연결 승인 · B4/B5 · TQ-0 · TQ-1 Int
업체 연동 주소 이전 안전장치 MC-P10 · Admin AD-1~4 · QA-5
아이디/비번 찾기 FE draft · lockedUntil draft (AC-4 / AC-4b FE)
소비자 FE-B1~B13 · 고객센터 MVP+CS-2 · API-CS · AD-CS · FE-CS-3 · FE-CS-4·5(메신저형·사진)
전환 중 탭 유실 QA-9
```

### 트랙 A — API / Admin (인프라·운영)

| 순위 | ID | 작업 | 비고 |
|------|-----|------|------|
| ~~1~~ | ~~**TQ-4**~~ | Worker Lease·멱등 ✅ 2026-12-10 | merchant.md §18.2.9 |
| ~~1~~ | ~~**TQ-5**~~ | Sandbox E2E (CHARGE·REDEEM) ✅ 2026-12-10 | merchant.md §18.2.10 |
| 2 | **AD-*** | Admin 워크벤치 잔여 | ~~AD-7~~ 수수료 내역(2026-12-10)·정산(2026-12-11) 완료 — 후속은 포털 정산 화면·체인/은행 API 연동. ~~AD-5·6~~ 대시보드로 대체 · ~~AD-8~~ 지급 작업 이상 알림·지표 완료(2026-12-10). SoT `ops-workbench-backlog.md` |
| 3 | **NT-9** | MatchingWaiting 이탈 QA | 실기기. 코드 블록 아님 |

### 트랙 B / 고객센터

| 순위 | ID | 작업 | 비고 |
|------|-----|------|------|
| 1 | migration · ops-summary · `/support` 소켓 | 후속 | [`support.md`](../domains/support.md) §14.4 |
| 2 | 가이드 별점 평가 | 저장 API(가이드 피드백) 먼저 | FE-CS-5에서 UI 보류 |
| — | ~~FE-B*~~ · ~~FE-CS-MVP/2~~ · ~~API-CS~~ · ~~AD-CS~~ · ~~FE-CS-3~~ · ~~FE-CS-4·5~~ | | 2026-12 |

### 병렬·별도 브랜치 (기능과 섞지 않음)

```text
~~QA-5 API spec 타입~~ → QA-2·3 prettier → QA-1·4 eslint
QA-8 SEED 메이저 업그레이드
IN-4 설치 가이드 시각 자료
```

### P2 / 보류

```text
AC-6·7 패스키 · EX-6 호가 · OT-1 Store/Community
OT-2 Split Compose↔HTTP · D23 · features/merchant 앱 내 CHARGE
NT-4 SSE Redis · MC-P3 D13 · N4b 2차(SellOrder.tradeId→내역)
NT-2 스와이프 보관 (SEED 부재로 보류)
AC-3 reset rate limit · SENSITIVE_LOCKED (FE-B5b 후속)
고객센터: migration · ops-summary/소켓 · 하단 탭 — support.md §14.4
```

### 새 에이전트 핸드오프 메모

1. 큰 틀 SoT는 **이 파일 §10**. 고객센터는 [`support.md`](../domains/support.md). 소비자 FE 갭은 [`fe-consumer-gaps.md`](./fe-consumer-gaps.md).  
2. 알림 이동: `useFlow().pop` 금지 → `goBack` / `resolveNotificationDestination`.  
3. SellOrderDetail 구매신청 시트 자동 open 금지 (`sheetExplicitOpen`만).  
4. DONE ≠ 완료: `TRADE_REQUEST_ACCEPTED` / `PAYMENT_REPORTED` DONE은 계속 `Trade`.  
5. **다음 착수 기본값: AD-*** 잔여. ~~TQ-4~~ · ~~TQ-5~~ 완료(2026-12-10). CS 후속은 migration/ops-summary/소켓. Production ON은 §8.9.

---

## 11. 체크 갱신 규칙

- 화면/API가 main에 머지되면 해당 행을 `[x]` 또는 `[~]`로 바꾼다.
- 큰 틀 1차 완료 기준을 만족하면 섹션 상단에 `완료: YYYY-MM-DD`를 적는다.
- API만 있고 FE가 없으면 `[~]`로 두고 “FE 연동”을 남긴다.
- §10 다음 큐는 작업 착수·완료 시 순위를 다시 맞춘다.
