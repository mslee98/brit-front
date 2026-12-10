# Merchant Domain (Phase 2 — C2B)

> **문서 상태:** Draft v1.8  
> **대상:** BRIT 사용자·운영자·제휴 업체 개발자·업체 관리자  
> **목적:** 외부 업체와 BRIT MS의 연결, 충전, 환전, 수수료, 정산 및 운영 정책을 정의한다.  
> **설계 기준:** 기존 C2C 거래 도메인과 독립적으로 운영하며, 사용자 Coin/MS 원장은 재사용한다.  
> **생태계·사업 기준:** [`../architecture/brit-ecosystem-v1.md`](../architecture/brit-ecosystem-v1.md) (순잔액≠P2P MS · 수수료≠원금 · D19–D24)  
> **v1.3:** 파트너 SDK 최종 DX — `openCharge` / `openRedeem` · Operations API · Integration Kit (§6.5 · D25)  
> **v1.4:** CHARGE 금액은 파트너 확정이 아니라 Embed에서 잔액 확인 후 lock (§6.4 · §7 · D26)  
> **v1.5:** CHARGE 자산·동시성 상세(§8.8) · B5-0 REDEEM 한도 예약·`ASSET_LOCKED` 의미 고정(§8.7·§12·§18)  
> **v1.6:** B4↔B5 최종 검토 — `locked_balance`=여력 예약(≠MS 잠금) · 업체 지갑 공통 한도 공식(§12.7) · 예약 생명주기·원장(§12.6.8)  
> **v1.7:** Production CHARGE/REDEEM 게이트 — Intent 조기 차단 · Operations 방어선 · env 플래그 개방(§8.9)  
> **v1.8:** B4/B5 테스트·품질 갭 고정 · TQ 백로그·우선순위(§18.2) · §12.6.7 검증 수준 표기  
> **v1.8.1:** TQ-1 Postgres Integration (`docker-compose.test.yml` · `npm run test:int`) — §12.6.7 #4–8 Int · §18.2 현황 갱신  
> **v1.8.2:** TQ-2 settle 복구 Int (T2-a/b) · §12.6.7 #14 · §18.2.7  
> **v1.8.3:** TQ-3 Ops/게이트 Unit · Intent ON · HMAC Contract · §18.2.8

**관련 문서**
- 생태계 v1: `docs/architecture/brit-ecosystem-v1.md`
- 종합 아키텍처(Phase 1): `docs/architecture/trade-platform-summary.md`
- API 상세: `./api-spec.md` §6
- C2C UX: `../process/trade-payment-ux.md`
- C2C 시나리오: `../process/trade-scenarios.md`

---

## 1. 프로젝트 정의

### 1.1 한 줄 정의

외부 제휴 업체 사용자가 BRIT 계정을 연결하고, 보유한 MS를 해당 업체의 전용 포인트로 충전하거나 업체 포인트를 MS로 환전할 수 있도록 제공하는 **B2B2C 자산 전환 시스템**이다.

BRIT 전체 포지션은 **P2P·파트너 교환 생태계 운영자**이며, C2B의 주수익은 **확정 CHARGE/REDEEM 수수료**다. 현금 P2P를 BRIT가 보관하지 않는다고 중개·원장 책임이 사라지지는 않는다. 상세: `brit-ecosystem-v1.md`.

### 1.2 해결할 문제

| 현재 상황 | 문제 | 시스템 해결 방향 |
|---|---|---|
| 업체마다 별도 포인트 운영 | 서로 다른 포인트를 직접 연동하기 어려움 | BRIT MS를 공통 전환 자산으로 활용 |
| 업체별 독립 회원 계정 | 동일 사용자 식별이 어려움 | 업체 회원과 BRIT 회원 연결 |
| 업체마다 다른 연동 기술 | 개발 및 유지보수 부담 | 공통 SDK 및 API 계약 |
| 서로 다른 자산 원장 | 차감·지급 불일치 위험 | 양측 원장과 전환 상태 관리 |
| 업체별 별도 수수료 | 거래별 수익 추적 어려움 | 수수료 스냅샷 및 정산 원장 |

### 1.3 시스템 책임

**BRIT**
- 업체 Client 인증
- BRIT 사용자 로그인
- 업체 회원 계정 연결
- MS 잔액 및 원장 관리
- 충전·환전 상태 관리
- 외부 지급 결과 검증
- 수수료·정산 관리
- 감사 및 장애 복구

**제휴 업체**
- 업체 회원 인증
- 업체 회원 식별자 제공
- 자체 포인트 잔액 및 원장 관리
- BRIT의 전환 요청에 따른 포인트 지급·차감
- 외부 거래번호 기반 처리 결과 조회
- BRIT Webhook 수신 및 운영 처리

**BRIT SDK**
- 브라우저에서 BRIT Hosted UI(팝업/Embed) 실행 · `postMessage` 결과 수신
- Origin/Source 검증, 취소·오류·닫힘 반환
- **프레임워크 중립**(React 의존 없음). **Secret·원장·Partner HTTP는 담지 않음**
- 파트너 공개 표면은 **충전·환전·상태**만 (§6.5). MS·PIN·수수료·P2P·정산은 BRIT 전담

SDK는 자산 원장을 직접 수정하지 않는다. 배포·최소 API는 §5.0·§6·§6.5.

---

## 2. C2C와 C2B의 차이

| 항목 | C2C (Phase 1) | C2B (Phase 2) |
|---|---|---|
| 거래 상대 | 다른 사용자 | 제휴 업체 |
| 자산 이동 | 사용자 → 사용자 | 사용자 ↔ 업체 |
| 실제 결제 수단 | 원화 계좌이체 | BRIT MS·업체 포인트 |
| 매칭 | 필요 | 불필요 |
| 승인 | 구매자·판매자 | 사용자 PIN·업체 API |
| 완료 조건 | 입금 확인·MS 이전 | MS 원장·업체 원장 처리 확인 |
| 상태 머신 | Trade | Merchant Exchange |
| UI | Trade Activity | BRIT Embed |
| 실패 복구 | 분쟁 중심 | 외부 API 대사 중심 |
| 수익 | MVP 방향: P2P 수수료 0 (`brit-ecosystem-v1` · D24) | **업체별 전환 수수료**(주수익) |

C2C의 `Trade`와 C2B의 `MerchantPayment/Exchange`는 동일한 상태 모델을 사용하지 않는다.

단, MS Wallet / Lot / Ledger는 공통 자산 도메인을 사용한다.

---

## 3. 핵심 사용자 및 역할

| 역할 | 목적 | 책임 |
|---|---|---|
| BRIT 사용자 | 업체 포인트 충전·환전 | 로그인, 연결 동의, PIN 승인 |
| BRIT 운영자 | 제휴 업체 운영 | 업체 승인, Client·수수료·정산 관리 |
| 업체 개발자 | BRIT 연동 구축 | SDK 설치, 서버 API·Webhook 구현 |
| 업체 관리자 | 업체 거래 운영 | 거래 조회, 실패 확인, 정산 조회 |
| 업체 서버 | 외부 자산 처리 | 포인트 예약·지급·차감·결과 조회 |

업체 관리자와 BRIT 일반 사용자 계정은 동일 인물일 수 있지만, 업체 관리 권한과 개인 자산은 별도로 관리한다.

---

## 4. Merchant와 Client 구조

### 4.1 Merchant

`Merchant`는 제휴 업체 자체를 나타낸다.

주요 속성 (`partners`):
- `id`
- `code`
- `name`
- `status`
- `contactName` / `contactPhone` / `contactEmail` / `contactTelegram`
- `memo`
- `createdAt`

상태 (확정):

`ACTIVE ↔ SUSPENDED`, `ACTIVE|SUSPENDED → TERMINATED`  
관리자 등록 시 즉시 `ACTIVE`. 사업자등록번호는 MVP에서 수집하지 않는다.

업체 상태와 Client 상태는 독립적으로 관리한다.

### 4.2 Merchant Client

업체가 BRIT 시스템을 호출하기 위한 인증 단위다.

주요 속성:
- `clientId`
- `merchantId`
- `environment`
- `clientType`
- `status`
- `allowedOrigins`
- `scopes`
- `webhookUrl`

업체 하나가 Sandbox와 Production Client를 각각 가질 수 있다.

### 4.3 API Secret

- Secret은 업체 서버에서만 사용한다.
- 브라우저 SDK에 Secret을 전달하지 않는다.
- 서버에는 Secret 원문 대신 안전한 검증 정보만 저장한다.
- 최초 발급 시 원문을 한 번만 제공한다.
- 회전·폐기 이력을 보존한다.

인증 수단에 따라 API Secret 또는 비대칭키 서명 기반 인증을 사용할 수 있다.

### 4.4 업체 등록 프로세스 (1차 — 관리자 수동)

신청은 메신저·메일로 받는다. 시스템 내 셀프 온보딩은 없다.

1. BRIT 운영자가 관리자 페이지에서 업체 생성 → 즉시 `ACTIVE`
2. 업체 담당자가 일반 회원가입 후 승인(`users.ACTIVE`)
3. BRIT 운영자가 `partner_members`로 사용자↔업체 수동 연결
4. 업체 OWNER가 `brit-partner` 「연동」에서 Sandbox Client 발급 · Origin (Admin도 가능)
5. (후속) 연동 테스트 · Production Client · CHARGE/REDEEM

**1차 담당자 규칙** (`partner_members`)

- 연결 대상은 `users.status = ACTIVE`만
- 사용자당 ACTIVE 소속 업체 **1개**. 이미 소속이면 추가 금지, **재배정(변경)**만
- `SUSPENDED` 업체에도 신규 담당자 추가 가능
- `TERMINATED` 업체에는 추가 불가, 기존 담당자 역할 변경·해제만
- 역할: `OWNER` / `MANAGER`
- 최종 사용자 Embed 동의 연결(`user_partner_links`)은 1차 범위 밖

구현 SoT: `brit-api/docs/p0/p0-partner-admin-onboarding.md`  
정책 요약: `docs/roadmap/partner-onboarding-policy.md`

---

## 5. 업체 계정 연결 (Merchant Account Linking)

> **구분:** §4.4의 `partner_members`는 **업체 담당자(운영자)** 연결이다.  
> 이 절의 연결은 **최종 사용자**가 Embed에서 CHARGE/REDEEM 하기 위한 `user_partner_links`다.  
> (팝업 연결·code 교환·Admin 해제는 구현됨. 사용자 앱의 연결 목록·해제는 후속.)

### 5.0 범용 전제 (확정) — 업체는 BRIT가 아니다

제휴 대상은 **다양한 외부 업체**(게임·커머스·플랫폼 등)다. 대부분 이미 **자체 회원 체계·로그인·회원 키**를 갖고 있다.  
`brit-sample-shop`은 BRIT 제품이 아니라, 그런 업체를 흉내 내는 **연동 샘플**이다.

따라서 기본 통합 모델은 “샵에 BRIT 아이디로 로그인”이 아니라 아래다.

```text
업체 회원 (partnerUserKey)  ←연결→  BRIT 사용자 (userId)
```

| 주체 | 책임 |
|---|---|
| 업체 | 자사 회원 인증·세션. `partnerUserKey`는 **업체 회원 식별자** (형식은 업체마다 다름) |
| BRIT | BRIT 계정 로그인·연결 동의·`user_partner_links`·전환 원장 |
| SDK / Embed | 인증 UI는 BRIT 쪽만. 업체 페이지에 BRIT 비밀번호를 받지 않음 |

**하지 않는 것 (기본 경로)**

- `partnerUserKey`를 BRIT `login_id`로 강제하지 않는다. 업체 회원 시스템을 BRIT에 종속시키기 때문이다.
- 업체 웹에 BRIT 아이디/비밀번호 입력란을 두지 않는다 (피싱·신뢰 경계).
- 샘플 샵의 “데모 회원 키 입력”을 BRIT 로그인과 동일시하지 않는다. 그것은 **업체 로그인 흉내**다.

#### 두 모드

| 모드 | 용도 | `partnerUserKey` | SDK 기본 |
|---|---|---|---|
| **연결 (Link)** | 업체가 이미 회원을 갖고 있음. 구글 “계정 연결”과 동일 | 업체 회원 키 | **기본·범용** |
| **BRIT로 로그인 (IdP, 옵션)** | 업체 회원이 없고 BRIT를 IdP로 씀 | 동의 후 `login_id` 등으로 생성 가능 | **후속·별도 제품** |

문서·샘플·Sandbox SDK는 **연결 모드**만 기준으로 한다. IdP 모드는 요구가 생길 때 별도 API·카피로 분리한다.

#### UX 채널

| 방식 | 기본 여부 | 이유 |
|---|---|---|
| **팝업 + `postMessage(code)`** | 기본 | 3rd-party cookie/`SameSite`에 강하고, OAuth·패스키처럼 “인증만 하고 일회용 값만 반환” |
| iframe | 비기본 | 업체 페이지 내 임베드 UX가 필요할 때만. 세션·쿠키 이슈가 커 SDK 기본으로 두지 않음 |

반환 계약은 패스키/OAuth와 같다. 업체는 **일회용 `code` → `exchange` 결과**만 받고, BRIT 비밀번호·세션 쿠키를 받지 않는다.

#### “일치”의 의미 (확정)

연결 모드는 **두 식별자를 붙이는 것**이지, 문자열이 같아야 한다는 뜻이 아니다.

```text
업체 회원키 (partnerUserKey)  ≠  BRIT login_id
         └──────── link ────────┘
```

| 검증 | 필수? | 담당 | 현재 |
|---|---|---|---|
| **세션 바인딩** — `exchange`로 나온 `partnerUserKey`가 **지금 업체에 로그인한 회원**과 같은지 | **필수** | 업체 서버 | 샘플: `LINK_MEMBER_MISMATCH` |
| **POL-LINK-001** — 해당 업체에서 키·BRIT 유저 1:1 | **필수** | BRIT API | 구현됨 |
| **BRIT 클라이언트 승인** — 로그인된 BRIT(앱·PWA·웹)에서 승인/거절 또는 코드 입력 | **필수 · 구현됨 (P9-1…7)** | BRIT Embed 대기 + BRIT 클라이언트 | §5.2.1 / MC-P9 |
| **동의 UI** — 업체명 + 마스킹 회원 키 표시 | 권장 · 구현됨 | BRIT 승인 화면 | MC-P9 |
| **거래 PIN** — 연결 이후 CHARGE/REDEEM 건마다 | **CHARGE Intent 경로 구현** | Intent/Embed (B3) | 동기 `charge`는 PIN 없음(임시 Sandbox). REDEEM Embed는 B5 |
| **`login_id` === `partnerUserKey`** | **기본에선 하지 않음** | — | IdP 모드 전용(후속) |

잘못된 해석: “샵에 BRIT 아이디를 쳐서 같게 맞춘다.”  
올바른 해석: “이 code가 **내가 연결을 연 그 업체 회원**에 대한 것인지만 확인한다.”

**신뢰 전제와 한계:** 연결은 “업체 세션을 쓸 수 있는 사람”과 “**BRIT 클라이언트에서 승인한 사람**”을 묶는다.  
샵만 탈취한 공격자는 피해자 BRIT 기기/세션 없이는 연결을 끝낼 수 없다.  
신분증 수준의 본인인증은 아니며, BRIT 계정·기기를 함께 가진 경우에는 여전히 연결 가능하다. 돈 이동은 §5.2.2 거래 PIN으로 막는다.

> **레거시 (MC-P7):** 샵에 4자리 표시 → Embed 입력은 **세션 페어링**이었고 본인 일치 증명이 아니었다. **P9-7에서 제거 완료.** 제품 SoT는 §5.2.1(MC-P9).

#### 최소 SDK 표면 (연결 모드 · 확정 방향)

**DX 목표:** 업체 개발자가 **복사할 코드**를 최소화한다. React/Vue/레거시 여부와 무관하게 같은 계약.  
**파트너 공개 최종 표면:** §6.5 (`openCharge` / `openRedeem` / `getStatus`). 아래는 연결·현재 구현(B3) 계약이다.

업체가 붙일 때 Secret은 **업체 서버만**, 브라우저는 공개 `clientId`(선택)와 서버가 준 `sessionToken`/`linkUrl`/`payUrl`만 다룬다.

**연결 — 목표 프론트 사용 (개념 · 현재 구현)**

```text
const result = await openBritLink(() => shopApi.createLinkSession())
if (result.status === 'LINKED') await shopApi.exchangeLinkCode(result.code)
```

> **최종 DX (§6.5):** 파트너는 연결을 별도 필수로 노출하지 않아도 된다.  
> `openCharge` / `openRedeem` 최초 실행 시 Hosted UI가 로그인·계정 연결을 유도한다.  
> `openBritLink`는 사전 연결 UX가 필요할 때만 유지한다.

**브라우저 (공개, Secret 없음)**

- `openBritLink(getLinkUrl): Promise<{ status, code? }>` — 팝업 열고 `postMessage`로 `code` 수신 (현재)
- `openBritPay(getPayUrl)` — CHARGE Intent 팝업 (B3 현재). 최종 이름은 `openCharge` (§6.5)
- `getLinkUrl` / `getPayUrl`은 **업체가 제공**. SDK는 URL을 어디서 만드는지·Secret이 뭔지 모름
- 코어는 **바닐라 JS/TS** (`window.open` · `postMessage`). React 훅/컴포넌트는 SDK에 넣지 않음

**업체 서버 (Secret)**

1. `POST /v1/partner/link-sessions` — body: `{ partnerUserKey, partnerUserLabel?, returnOrigin }` → `{ linkUrl, … }`  
   (`partnerUserKey`는 요청 본문이 아니라 **업체 로그인 세션**에서 꺼내는 것을 권장.  
   **업체 웹에 OTP/코드를 표시하지 않는다.** 표시·승인은 BRIT 팝업·BRIT 클라이언트 책임)
2. `POST /v1/partner/link-sessions/exchange` — body: `{ code }` → `{ linkId, partnerUserKey, linkedAt, … }`
3. 응답 `partnerUserKey`와 현재 세션 회원이 다르면 저장하지 않고 거절
4. (충전·환전) 거래 세션/Intent 생성 → `sessionToken` 또는 `payUrl` 발급.  
   **`partnerUserKey`·거래 유형은 업체 서버에서 고정.** CHARGE **최종 금액**은 Embed에서 잔액 확인 후 `POST …/lock`으로 서버에 고정한다 (§6.4 · §7 · D26).  
   (하위 호환: create에 `amount`를 넣으면 생성 시점에 즉시 확정)

**배포 형태 (같은 API · 소스 하나 → 빌드만 분기)**

| 방식 | 사용 예 | 대상 |
|---|---|---|
| **npm ESM** | `import { Brit } from '@brit/sdk'` 또는 named export | Vite/Webpack/Next 등 번들러 |
| **script / IIFE** | `<script src="…/brit-sdk.min.js">` → `Brit.openCharge(...)` | PHP/JSP·정적 HTML·CDN |
| ESM CDN (후속) | `import` from CDN URL | 모던 정적 페이지 |

- 전역 이름은 짧은 네임스페이스 **`Brit`**.
- 공개 `clientId`(토스 `clientKey`와 유사)는 브라우저에 둘 수 있다. **Client Secret은 절대 브라우저에 두지 않는다** (D17·D25).
- script URL은 **버전 고정**을 권장 (`@0.1.0`). `latest`만 쓰면 깨질 수 있음.

**SDK에 넣지 않는 것**

- 업체 페이지의 BRIT 아이디/비밀번호, iframe 기본 채널, 브라우저 Client Secret, `login_id` 강제 일치
- Client Secret · Partner API 호출 · `partnerUserKey` 저장 · 충전/원장 HTTP · 금액·회원키 임의 수정
- React/Vue 전용 어댑터 패키지 (필요하면 업체가 한 줄 래핑)
- 연결 승인 UI·거래 PIN UI — 승인·PIN은 **BRIT Hosted UI**. SDK는 “창 열고 결과 받기”만
- **P2P 매칭·법인 P2P** — BRIT 플랫폼·법인 계정 영역. 파트너 SDK에 넣지 않음 (§6.5)

**분리·확장**

- 현재(B3): `openBritLink` / `openBritPay`
- 최종(§6.5 · D25): `openCharge` / `openRedeem` / `getStatus` (+ 내부에서 연결 유도)
- 패키지·설치 가이드는 **MC-P5 / B3s 완료**. 소스는 `brit-sdk/` (`@brit/sdk`). 샘플은 `file:../brit-sdk`로 사용.

### 5.1 기본 정책

**POL-LINK-001 — 업체별 계정 1:1 연결 (확정)**

- 한 BRIT 사용자는 동일 업체의 회원 계정 하나만 활성 연결할 수 있다.
- 하나의 업체 회원 계정은 하나의 BRIT 사용자에게만 활성 연결할 수 있다.
- 다른 업체와의 연결 개수에는 제한을 두지 않는다.
- 업체 회원 계정 변경은 기존 연결을 수정하지 않고 신규 연결로 처리한다.
- 연결 해제 후에도 기존 전환 및 정산 이력은 보존한다.
- `partnerUserKey`는 업체 측 식별자다. BRIT `login_id`와 같을 필요는 없다 (§5.0).

| 상황 | 처리 | 오류 코드 |
|---|---|---|
| 같은 사용자·같은 회원 키 재요청 | 기존 ACTIVE 연결 반환 (동의 재요구 없음) | — |
| 이미 같은 업체 다른 회원 키와 ACTIVE 연결된 사용자 | **거절.** 기존 연결 해제 후 재시도 안내 | `PARTNER_USER_ALREADY_LINKED` |
| 다른 BRIT 사용자에게 ACTIVE 연결된 회원 키 | 거절 | `PARTNER_USER_LINK_ALREADY_EXISTS` |
| 연결 해제 | 행을 `UNLINKED`로 남김. 같은 키·사용자로 신규 연결 가능. 업체는 `GET /partner/user-links/:key`로 ACTIVE 재확인 | — |
| 해제 시 진행 중인 전환 | **해제 허용.** 시작된 전환은 시작 시점 연결로 끝까지 처리, 이후 신규 전환만 차단 | `PARTNER_USER_LINK_NOT_FOUND` (신규) |

DB: `user_partner_links`에 `status = 'ACTIVE'` 부분 유일 인덱스 2개 — `(partner_id, partner_user_key)`, `(partner_id, user_id)`.  
전환(`partner_exchanges.user_partner_link_id`)은 해제된 연결 행도 계속 참조한다.

BRIT 계정 하나는 여러 업체 계정과 연결할 수 있다.

예시:

| BRIT User | Merchant | Merchant Member | Status |
|---|---|---|---|
| USER-001 | SHOP-A | A-123 | ACTIVE |
| USER-001 | SHOP-B | B-456 | ACTIVE |
| USER-001 | SHOP-C | C-789 | ACTIVE |

업체별 연결은 독립적으로 생성·해제한다.

### 5.2 최초 연결 프로세스 (구현: OAuth authorization code 방식)

구글 서드파티 **계정 연결**과 같은 구조다 (§5.0 연결 모드).  
전제: 사용자는 이미 **업체 사이트에 업체 회원으로 로그인**한 상태다.  
연결은 **사용자 동의 시점**에 생기고, 업체 서버가 Secret으로 code를 교환해 확정을 확인한다.

**제품 정책 (확정):**

| 단계 | 수단 | 상태 |
|---|---|---|
| 최초 연결 | **BRIT 클라이언트 승인** (§5.2.1) | 확정 · **구현됨** (MC-P9 P9-1…7). 레거시 MC-P7 제거 완료. P9-8 푸시는 선택 |
| 연결 이후 충전·환전 | **거래 PIN** 건마다 (§5.2.2, B3) | CHARGE Intent+Embed PIN 구현. 동기 `charge`/`redeem`은 PIN 없음(Sandbox) |

```mermaid
sequenceDiagram
  participant ShopWeb as 업체웹
  participant ShopServer as 업체서버
  participant Api as BritApi
  participant Popup as BRIT팝업
  participant BritApp as BRIT앱_웹
  ShopWeb->>ShopServer: BRIT 연결하기
  ShopServer->>Api: POST /v1/partner/link-sessions
  Api-->>ShopServer: linkUrl
  ShopWeb->>Popup: window.open(linkUrl)
  Popup->>Api: (선택) 로그인·세션 조회
  Popup->>Popup: 4자리 코드 표시 + 승인 대기
  Api-->>BritApp: 푸시·알림함·인앱 배너(소켓)
  BritApp->>Api: 승인 또는 코드 입력 후 승인/거절
  Api-->>Popup: 소켓으로 CONSENTED/REJECTED
  Api-->>Popup: authorization code
  Popup->>ShopWeb: postMessage(code) to returnOrigin
  ShopWeb->>ShopServer: code 전달
  ShopServer->>Api: POST /v1/partner/link-sessions/exchange
  Api-->>ShopServer: linkId, partnerUserKey
```

1. 사용자가 **업체** 홈페이지에 **업체 회원**으로 로그인한다. (BRIT 아이디 입력이 아님)
2. 「BRIT 연결하기」(또는 첫 충전)를 누른다.
3. 업체 서버가 **현재 세션의** `partnerUserKey`·표시명·`returnOrigin`으로 연결 세션을 만든다. `returnOrigin`은 해당 Client에 등록된 Origin만 허용한다.
4. SDK가 `brit-front` `/embed.html#session=…` **팝업**을 연다. 토큰은 URL fragment로만 전달하고 팝업이 즉시 주소창에서 지운다. **업체 웹에는 코드를 표시하지 않는다.**
5. 팝업은 (필요 시) BRIT 로그인을 받은 뒤 **4자리 연결 코드를 크게 보여 주고 승인 대기**한다. 실시간 상태는 **소켓**으로 받는다(폴링 비권장).
6. 사용자는 **이미 로그인된 BRIT 클라이언트**(폰 앱·설치 PWA·데스크탑 브라우저 탭)에서 승인한다 (§5.2.1). 업체 페이지는 BRIT 비밀번호를 받지 않는다.
7. BRIT이 POL-LINK-001 기준으로 상태를 판정한다 — `NEW` / `ALREADY_LINKED_SAME` / `CONFLICT_OTHER_KEY` / `CONFLICT_KEY_TAKEN`. 충돌이면 연결하지 않고 안내한다. (`ALREADY_LINKED_SAME`은 재승인 생략 가능)
8. BRIT 클라이언트에서 승인되면 `user_partner_links`를 만들고, 팝업이 1회용 authorization `code`를 `returnOrigin`으로 `postMessage`한다.
9. 업체 서버가 code를 교환해 `partnerUserKey`가 **현재 업체 세션 회원**과 같은지 확인한 뒤 연결 상태를 저장한다.
10. 이후 충전·환전은 **건마다 BRIT PIN**으로 승인한다 (§5.2.2, B3). Sandbox 동기 API만 있는 동안은 PIN 없이 동작할 수 있으나 운영 경로로 쓰지 않는다.

세션 토큰·authorization code·연결 코드는 DB에 SHA-256 해시만 저장한다(`partner_link_sessions`).  
상태: `PENDING` → (BRIT 클라이언트 승인) → `CONSENTED` → `EXCHANGED`, 또는 `REJECTED` / `EXPIRED`.

#### 5.2.1 BRIT 클라이언트 승인 — 앱·웹 승인 (확정 · MC-P9 P9-1…7 완료)

**목적:** 연결 확정을 **BRIT에 로그인된 클라이언트**(앱·PWA·데스크탑 웹)에서만 하게 한다.  
업체는 `openBritLink`만 쓰고, OTP/승인 UI를 만들지 않는다. (넥슨 플러그형: PC/팝업에 코드·대기, 승인 앱·웹에서 처리)

**약속 문구:** “BRIT 기기·세션에서 승인한 연결”이다. 신분증 본인확인·KYC가 아니다.

**UX 원칙**

- 이탈 일부는 감수한다. 대신 BRIT 쪽 진입·승인 UI를 단순하게 유지한다.
- **푸시는 가속 장치**다. 실패해도 같은 요청이 **알림함**과 **열린 BRIT 화면의 배너/시트**에 남는다.
- **데스크탑도 1급 클라이언트**다. 폰 전용이 아니라, 팝업 옆 BRIT 탭/PWA에서도 승인·코드 입력이 가능해야 한다.
- 실시간 동기화는 **소켓**을 기본으로 한다(팝업 대기, 인앱 배너/알림함 갱신). 폴링은 폴백(P9-2 임시 허용).

##### 보안 계약 (P9-0 · 구현 필수)

| 규칙 | 내용 |
|---|---|
| **팝업 claim 필수** | Embed에서 BRIT 로그인 후 `claimedUserId`를 세션에 고정한다. 다른 사용자가 이미 claim한 세션은 거절 |
| **코드 표시 시점** | claim **이후**에만 팝업에 4자리 표시. 업체 create 응답의 평문 코드는 쓰지 않음(레거시 제거) |
| **코드 조회 범위** | `by-code`는 **전역 PENDING 검색 금지**. `claimedUserId === 현재 userId`인 세션만 해시 대조 |
| **승인 주체** | approve/reject는 claim된 사용자와 동일 계정만. 알림·배너도 그 userId에게만 |
| **4자리 브루트포스** | 위 claim 스코프 + 세션당 5회 + TTL 3분. claim 없는 코드는 승인 경로에 진입 불가 |
| **팝업 조기 종료** | 팝업을 닫으면 샵이 `postMessage(code)`를 못 받을 수 있다. 카피: “승인될 때까지 이 창을 닫지 마세요”. 후속: 샵 측 연결 상태 조회(별도) |

##### 제품 표

| 항목 | 정책 |
|---|---|
| 사용 시점 | **최초 연결(NEW)만.** `ALREADY_LINKED_SAME`은 팝업에서 재승인·코드 생략 가능 |
| 팝업 역할 | ① 로그인(claim) ② 코드 **표시** ③ “BRIT에서 승인해 주세요” + 대기. **최종 승인 CTA 없음** |
| 연결 코드 | 숫자 **4자리**. 팝업만 표시. 업체 웹 표시 **금지** |
| 승인 경로 (우선순위) | ① 열린 BRIT **배너/시트** → ② **알림함** → ③ OS/PWA **푸시**(선택) → ④ **코드 수동 입력** |
| 승인 화면 | 업체명·마스킹 회원 키 + **승인 / 거절** |
| 저장 | `pairing_code_hash` (+ 팝업 표시용 평문은 claim 후 Embed에만, 종료 시 삭제). `claimed_user_id` / `claimed_at` |
| 만료 | 세션 TTL **3분**. `EXPIRED` 시 팝업·BRIT 문구 통일. Embed에 줄어드는 타이머 막대 |
| 시도 | 코드 입력 최대 **5회** / 세션 |
| create 응답 | `{ linkUrl, expiresAt, … }`. 업체용 `pairingCode` **없음** |
| 소켓 (P9-4) | `link_session.pending` / `approved` / `rejected` / `expired` |
| 알림 (P9-5) | **claim 이후**에만 해당 userId 알림함 생성 |

##### API 스케치 (P9-1+)

```text
# Embed (JWT + sessionToken)
POST /v1/embed/link-sessions/:token/claim     # claimedUserId 고정 · 코드 평문 1회/조회용
GET  /v1/embed/link-sessions/:token           # 상태·코드(claim 후)·linkState
GET  /v1/embed/link-sessions/:token/events    # SSE link_session (승인·거절·만료)
GET  /v1/embed/link-sessions/:token/wait      # 상태 1회·SSE 폴백

# BRIT 클라이언트 (JWT)
POST /v1/me/partner-link-approvals/preview    # { pairingCode } | { sessionId }
POST /v1/me/partner-link-approvals/approve    # { pairingCode } | { sessionId }
POST /v1/me/partner-link-approvals/reject
```

##### 구현 블록

| ID | 범위 | Done |
|---|---|---|
| **P9-0** | 본 절 계약 | ✅ 문서 합의 (본 절) |
| **P9-1** | claim·승인 API | ✅ |
| **P9-2** | Embed 코드+대기 UI | ✅ 팝업 표시·SSE 대기(폴링 폴백) |
| **P9-3** | BRIT 코드 입력 화면 | ✅ `PartnerLinkApprove` · 알림 deepLink |
| **P9-4** | 소켓(SSE) | ✅ Embed `/events` · 폴링은 폴백만 |
| **P9-5** | 알림함 | ✅ claim 후 `PARTNER_LINK_APPROVAL_REQUESTED` |
| **P9-6** | 인앱 배너 | ✅ 기존 글로벌 배너 + deepLink |
| **P9-7** | 레거시 제거 | ✅ 샵 OTP·create 평문·Embed consent pairing 삭제 |
| **P9-8** | 웹 푸시 | 선택 · 미착수 (`push: false`) |

##### 1차 수용 시나리오 (S1)

1. 샵 회원 로그인 → 연결하기 → 팝업 claim(BRIT 로그인) → 코드 표시  
2. 다른 BRIT 탭에서 코드 입력(또는 알림/배너) → 승인  
3. 팝업이 code를 샵에 전달 → exchange → 연결됨  

P9-1…7 기준 S1은 코드·알림함·배너·SSE로 수용. P9-8 푸시는 선택 확장.

**승인(코드·알림)이 증명하는 것:** claim된 BRIT 계정의 클라이언트에서 이 link-session을 확정했다.  
**증명하지 않는 것:** 신분증 본인인증. 샵+공격자 BRIT를 모두 가진 경우(S8)는 막지 않음 → 거래 PIN·연결 목록 해제로 완화.

**레거시 MC-P7:** 샵 표시 → Embed 입력. **P9-7에서 제거 완료.** Embed consent는 ALREADY_LINKED_SAME만 유지.

**함께 둘 것:** 연결 목록·해제(B2), 거래 PIN(§5.2.2), (선택) 샵 재인증.

백로그: **MC-P9** P9-1…7 **완료**. P9-8(웹 푸시)만 선택.

#### 5.2.2 거래 PIN — 연결 이후 건마다 (확정 · CHARGE 구현)

**목적:** 연결만으로 MS·포인트가 움직이지 않게 한다. “연결은 한 번, 돈 이동은 매번 승인.”

| 항목 | 정책 |
|---|---|
| 사용 시점 | ACTIVE 연결 이후 **CHARGE / REDEEM 매 건** |
| UI | Intent + Embed `/embed-pay.html#intent=` 에서 PIN (B3) |
| Sandbox 동기 `POST /partner/exchanges/charge\|redeem` | 개발·연동 검증용. **PIN 없음 → 운영 공개 경로로 쓰지 않음** |

백로그: **B3** CHARGE Intent+PIN 완료(샘플 포함). **MC-P5** `@brit/sdk` 완료. **B5-4** REDEEM Embed · **B5-5** `openBritRedeem`/`openRedeem`·샘플 환전 완료.

### 5.3 재방문

기존 연결이 ACTIVE이고 연결 당사자가 동일하면 연결 동의를 재요구하지 않는다.

단, 거래 승인은 별도로 수행한다.

### 5.4 연결 해제

사용자가 연결을 해제하면 이후 신규 전환 요청을 제한한다.

기존 완료 거래, 정산 근거와 감사 이력은 유지한다.

진행 중인 전환이 있을 경우 연결 해제가 해당 거래의 복구 책임을 없애서는 안 된다.

**진행 중 가드:** 해당 사용자·업체에 Intent `PAYMENT_PROCESSING` 또는 Exchange `ASSET_LOCKED` / `PARTNER_PROCESSING` / `RECONCILIATION_REQUIRED`가 있으면 `POST /v1/me/partner-links/:id/revoke`는 **409** (`PARTNER_LINK_REVOKE_BLOCKED_IN_FLIGHT`)로 거절한다. 잠금·대사 중인 자산을 연결 해제로 방치하지 않기 위함이다.

**클라이언트 UX:** 마이 → 연결된 업체 목록은 상세 확인용이다. 목록 탭만으로 해제하지 않고, 상세 바텀시트 → 최종 확인(Alert) 후 `POST /v1/me/partner-links/:id/revoke`를 호출한다. 연결 코드 승인은 보조 경로(SDK 연결이 기본)다.

### 5.5 연결 예외

- BRIT 로그인 실패
- 사용자 연결 동의 거부
- 업체 회원 식별자 변경
- 이미 다른 BRIT 회원에 연결된 업체 계정
- 업체 Client 정지
- 연결 세션 만료
- 사용자 계정 정지
- 연결 해제 후 재연결

동일 업체 다중 회원 계정 연결은 POL-LINK-001에 따라 허용하지 않는다.

---

## 6. SDK 및 Embed 구조

> **계약의 기준은 §5.0 · §6.5(최종 DX).** 이 절은 책임 경계·배포·Embed 과업·파트너 공개 API를 정리한다.  
> `@brit/sdk` 패키지: `brit-sdk/` (ESM + IIFE). 설치·예시는 `brit-sdk/README.md`. 샘플은 `file:../brit-sdk`.

### 6.1 SDK의 책임

SDK는 업체 브라우저에서 BRIT Hosted UI를 **쉽게 띄우고 결과만 받기** 위한 **얇은** Web 라이브러리다.

**파트너가 이해해야 할 핵심:** 스크립트 설치 → BRIT 창 열기 → (업체 서버) 포인트 처리.  
업체 개발자는 MS 원장·PIN·수수료·P2P·정산 구조를 몰라도 된다.

**하는 일**
- 사용자 클릭 직후 Hosted UI 오픈(차단 완화) → 서버가 준 `sessionToken`/`linkUrl`/`payUrl`로 이동
- `postMessage` Origin·Source 검증
- 연결·충전·환전 결과 상태 반환 (`COMPLETED` / `PROCESSING` / `FAILED` 등)
- (후속) 모바일에서 팝업 불가 시 리다이렉트 채널

**하지 않는 일**
- Client **Secret**을 브라우저에 둠 · Partner API HTTP · 원장 수정 · `partnerUserKey` 저장
- React/Vue 컴포넌트 강제
- iframe을 기본 채널로 제공
- P2P·수수료 계산·정산 UI

자산 원장은 업체 서버 + BRIT API가 수정한다. SDK는 원장을 건드리지 않는다.  
`onResult` / `postMessage`는 **UI용 신호**일 뿐, 포인트 지급·차감의 증거가 아니다. 실제 성공은 업체 서버↔BRIT 거래 기록으로 판단한다 (§8·§11).

### 6.2 사용 예시 (연결 · npm · 현재 B3)

```typescript
import { openBritLink } from "@brit/sdk";

button.addEventListener("click", async () => {
  const result = await openBritLink(async () => {
    const session = await shopApi.createBritLinkSession(); // 업체 서버
    return session.linkUrl;
  });
  if (result.status === "LINKED") {
    await shopApi.exchangeBritLinkCode(result.code); // 업체 서버 → BRIT exchange
  }
});
```

### 6.2.1 사용 예시 (연결 · script 태그 · 현재 B3)

```html
<script src="https://cdn.example.com/brit-sdk@0.1.0/brit-sdk.min.js"></script>
<script>
  document.getElementById("link").onclick = async () => {
    const result = await Brit.openBritLink(async () => {
      const session = await shopApi.createBritLinkSession();
      return session.linkUrl;
    });
    if (result.status === "LINKED") {
      await shopApi.exchangeBritLinkCode(result.code);
    }
  };
</script>
```

npm·script는 **동일 API**. 업체 서버가 Secret으로 link-session을 만들고, SDK는 팝업만 연다.  
충전(Intent·PIN) 현재 패턴: 서버가 Intent URL 발급 → `openBritPay` → 결과만 수신 (B3).  
**최종 파트너 표면은 §6.5** (`openCharge` / `openRedeem`).

### 6.3 팝업 · iframe · 리다이렉트

| 방식 | 기본? | 비고 |
|---|---|---|
| **데스크톱/모바일 팝업 + `postMessage`** | **기본** | §5.0. 3rd-party cookie에 강함 |
| 모바일 풀페이지 리다이렉트 | 후속 | 팝업 차단·OS WebView 대비 |
| iframe | **비기본** | 임베드 UX가 필요할 때만. 세션·쿠키 이슈가 커서 SDK 기본에 두지 않음 |

iframe의 인증 세션이 항상 유지된다고 가정하지 않는다. Hosted UI는 팝업을 기본으로 한다.

### 6.4 Embed 내 사용자 과업

팝업(또는 후속 리다이렉트) 안에서 사용자가 하는 일:

1. BRIT 로그인(팝업 또는 BRIT 클라이언트)
2. (최초 연결) 팝업은 코드·대기, **BRIT 클라이언트에서 승인/거절** (§5.2.1)
3. (CHARGE · 금액 미확정 Intent) **충전 가능 잔액** 확인 후 금액 입력(초안). 확인 화면으로 넘어가도 아직 lock하지 않음 → 뒤로가기로 금액 수정 가능  
   - 라벨: `충전 가능 잔액` (= 현행 판매 불가/nonSellable MS. §12.5)
4. (CHARGE) 요청 업체·Brit 차감·받을 포인트 확인. **(REDEEM · B5-4)** 금액 입력 없음 — create 시 고정 금액만 확인(차감 포인트 / 받을 Brit). 「승인 = 업체 차감 요청 · MS는 최종 완료 후」. 수수료는 사용자 Embed에 표시하지 않음. Intent 승인 기한은 임박 시에만 노출
5. CHARGE 「충전 승인하기」 시 `POST …/lock` → PIN. REDEEM은 lock 없이 PIN → `beginRedeemHold`. lock/금액 변경 불가(바꾸려면 취소 후 새 Intent)
6. 처리 진행·완료·실패·**확인 중(pendingReview)** 안내 (`PAYMENT_PROCESSING` 중 팝업 닫아도 서버 SoT 유지 · 최종은 status/Webhook). 폴링 한도 초과는 실패가 아니다 (§8.4 Embed 결과 UX).
7. **Production 게이트(§8.9):** Production Client는 CHARGE·REDEEM 모두 Intent create·authorize 전 차단(Sandbox만 시작, 또는 env 플래그 ON). 이미 `PAYMENT_PROCESSING`인 건 STATUS/settle 복구 유지.

업체가 사용자 BRIT 잔액을 직접 조회하는 API는 MVP에서 제공하지 않는다. 잔액·금액 입력은 **BRIT Hosted UI** 책임이다.

### 6.5 파트너 연동 최종 DX (D25)

> **결정 (D25):** 업체에는 **토스페이먼츠형** 최소 연동만 공개한다.  
> JS SDK + BRIT Hosted UI + 업체 서버 Operations API 2개 + 거래 세션 생성 + Webhook.  
> B3의 Embed·PIN·`openBritPay` 골격을 재사용하고, B4 잠금·확정·Webhook·대사를 수용한다.  
> **구현 상태:** 문서 SoT. 현재 패키지는 `openBritLink` / `openBritPay`(B3). 이름·세션 토큰 DX는 B4/B5와 함께 수렴.

#### 6.5.1 설계 원칙

| 원칙 | 내용 |
|---|---|
| 최소 공개 표면 | 파트너는 `openCharge` · `openRedeem` · `getStatus`만 알면 됨 |
| 서버 고정 세션 | `partnerUserKey`·거래 유형은 업체 백엔드가 세션/Intent 생성 시 고정. CHARGE **최종 금액**은 Embed `lock` 후 서버 고정(또는 create 시 `amount` 호환). 브라우저에서 임의 변조 불가 |
| 자동 계정 연결 | 회원가입 시 사전 연결 불필요. 최초 `openCharge`/`openRedeem`에서 Hosted UI가 유도 |
| 책임 분리 | PIN·MS·수수료·정산·P2P = BRIT / 포인트 지급·차감 = 업체 서버 |
| UI ≠ 원장 | SDK `onResult`는 UI 신호. 완료 기준은 업체 결과 확인 + BRIT 원장 확정 |

```text
업체 사이트 ──SDK──▶ BRIT Hosted UI (로그인·연결·PIN·Exchange)
     │                      │
     │                      ▼
     │                 BRIT Worker ──▶ 업체 Operations API (CREDIT/DEBIT)
     ▼
업체 서버 (세션 생성 · Webhook 수신 · 포인트 원장)
```

#### 6.5.2 SDK 공개 API (3개)

| SDK 기능 | 업체에서 하는 일 | BRIT에서 하는 일 |
|---|---|---|
| `openCharge()` | MS → 포인트 충전창 열기 | 로그인·연결·PIN·잔액·CHARGE |
| `openRedeem()` | 포인트 → MS 환전창 열기 | 로그인·연결·PIN·REDEEM |
| `getStatus()` | 전환 결과 조회(UI) | Exchange/Intent 상태 반환 |

```typescript
import { Brit } from "@brit/sdk";

const brit = new Brit({
  clientId: "brit_partner_abc", // 공개 키. Secret 아님
});

// MS → 업체 포인트
await brit.openCharge({
  sessionToken: chargeSessionToken, // 업체 서버가 BRIT에서 발급
  onResult: ({ status }) => {
    // COMPLETED | PROCESSING | FAILED — UI용
    // 실제 포인트 반영은 업체 서버(Operations / Webhook)에서
  },
});

// 업체 포인트 → MS
await brit.openRedeem({
  sessionToken: redeemSessionToken,
  onResult: ({ status }) => {
    console.log(status);
  },
});
```

| 현재(B3) | 최종(D25) | 비고 |
|---|---|---|
| `openBritLink` | (선택) 사전 연결 / Hosted UI 내부 유도 | 파트너 필수로 노출하지 않음 |
| `openBritPay` + CHARGE Intent | `openCharge({ sessionToken })` | 회원키·유형 서버 고정 · 금액은 Embed lock(또는 create amount) |
| (없음 · B5) | `openRedeem({ sessionToken })` | REDEEM Embed |
| Intent `GET` | `getStatus()` | UI 폴링·복귀 후 조회 |

**보안**

- `clientId`는 공개 식별자다. **Client Secret은 업체 서버만**.
- `sessionToken`은 짧은 수명. 유형·`partnerUserKey`는 세션/Intent에 서버 측 고정. CHARGE 금액은 Embed `lock`(JWT 사용자) 또는 create `amount`로만 고정.
- 브라우저에서 미lock 금액을 바꿔 authorize하거나, 타 사용자 포인트를 조작하는 구조를 허용하지 않는다.

#### 6.5.3 사용자 경험 (Hosted UI)

```mermaid
flowchart TD
  A[업체 사이트에서 BRIT 버튼 클릭] --> B[BRIT SDK 창 열기]
  B --> C{업체 계정과 BRIT 연결됨?}
  C -->|아니오| D[BRIT 로그인·계정 연결]
  D --> E{CHARGE 금액 확정됨?}
  C -->|예| E
  E -->|아니오| F[충전 가능 잔액 확인·금액 선택·lock]
  F --> G[전환 정보 확인]
  E -->|예| G
  G --> H[PIN 승인]
  H --> I[BRIT Exchange 처리]
  I --> J{처리 결과}
  J -->|완료| K[완료 안내]
  J -->|처리 중| L[확인 중 안내]
  J -->|실패 확정| M[실패 안내]
  K --> N[업체 사이트 복귀]
  L --> N
  M --> N
```

| SDK 상태 | 사용자에게 보여줄 내용 |
|---|---|
| `COMPLETED` | 충전·환전이 완료되었습니다 |
| `PROCESSING` | 처리 결과를 확인하고 있습니다 |
| `FAILED` | 전환하지 못했습니다. 자산 상태를 확인해 주세요 |

`FAILED`는 **실제 실패가 확정**되고 필요한 자산 복구가 끝난 경우에만 반환한다. 결과 불명은 `PROCESSING`을 유지한다 (§8.4·§11).

#### 6.5.4 업체 서버 — Operations API 2개 (B4 필수)

B4 모델 A를 유지하려면 업체가 포인트 지급·차감을 처리해야 한다.  
CHARGE/REDEEM을 업체마다 다르게 요구하지 않고 **공통 Operations**로 표준화한다 (§8.5와 동일 계약).

| API (업체 서버가 구현 · BRIT가 호출) | 역할 |
|---|---|
| `POST /brit/operations` | 포인트 지급(`CREDIT`) 또는 차감(`DEBIT`) |
| `GET /brit/operations/:exchangeId` | 해당 요청의 실제 처리 결과 조회 |

**① 포인트 처리 요청 예**

```json
{
  "exchangeId": "EX-20261116-001",
  "operation": "CREDIT",
  "partnerUserKey": "USER-1234",
  "amount": 50000,
  "assetCode": "SHOP_POINT"
}
```

- `CREDIT`: CHARGE — 업체 포인트 지급
- `DEBIT`: REDEEM — 업체 포인트 차감

**① 응답 예**

```json
{
  "exchangeId": "EX-20261116-001",
  "partnerTransactionId": "SHOP-TX-500",
  "status": "SUCCEEDED",
  "processedAt": "2026-11-16T03:00:00+09:00"
}
```

- `exchangeId`로 **멱등**. 동일 요청 재전송 시 포인트는 한 번만 반영하고 최초 결과를 재반환한다.
- 동일 ID에 다른 금액·방향이 오면 중복 성공으로 반환하지 말고 **충돌 거절**.

**② 처리 결과 조회**

`GET /brit/operations/:exchangeId` — 타임아웃·장애 시 BRIT Worker가 재조회한다.

| 결과 | 의미 | BRIT 처리 |
|---|---|---|
| `SUCCEEDED` | 지급·차감 확정 | 내부 MS 확정 |
| `FAILED` | 최종 실패 확정 | 잠금 해제 또는 지급 중단 |
| `PROCESSING` | 업체 처리 중 | 대기 후 재조회 |
| `NOT_FOUND` | 해당 거래 기록 없음 | 미처리로 단정하기 전 검증 필요 |
| `UNKNOWN` | 결과 불명 | 대사 유지 |

`NOT_FOUND`만으로 무조건 실패 확정하지 않는다. 기록 반영 지연이 있을 수 있다.

추가로 업체는 **거래 세션 생성**(Secret으로 BRIT 호출)과 **Webhook 수신**을 구현한다.

#### 6.5.5 전체 서버 처리 흐름

```mermaid
sequenceDiagram
  actor User as 사용자
  participant Shop as 업체 사이트
  participant ShopAPI as 업체 서버
  participant SDK as BRIT SDK
  participant Api as BRIT API
  participant Worker as BRIT Worker

  User->>Shop: 충전 또는 환전 클릭
  Shop->>ShopAPI: 거래 세션 요청
  ShopAPI->>Api: Session 생성 (서버 인증)
  Api-->>ShopAPI: sessionToken
  ShopAPI-->>Shop: sessionToken
  Shop->>SDK: openCharge / openRedeem
  SDK->>Api: Hosted UI 열기
  User->>Api: 로그인·계정 연결·PIN
  Api->>Api: Exchange 생성·자산 검증
  Api->>Worker: 영속 지급·차감 작업
  Worker->>ShopAPI: 포인트 CREDIT / DEBIT
  alt 성공 확정
    ShopAPI-->>Worker: SUCCEEDED
    Worker->>Api: MS 원장·수수료 확정
    Api-->>SDK: COMPLETED
    Api->>ShopAPI: 완료 Webhook
  else 최종 실패
    ShopAPI-->>Worker: FAILED
    Worker->>Api: 잠금 해제·실패 확정
    Api-->>SDK: FAILED
  else 응답 불명
    Worker->>ShopAPI: 거래 결과 재조회
    ShopAPI-->>Worker: 조회 상태
    Worker->>Api: 대사 또는 최종 확정
    Api-->>SDK: PROCESSING 또는 최종 결과
  end
```

REDEEM은 CHARGE와 자산 확보 순서가 다르다. 업체 포인트 차감(`DEBIT`) 확인 후 BRIT MS를 지급하며, 지급 전 업체 가용 한도·준비금 정책을 검증한다 (§12 · B5).

#### 6.5.6 Partner Integration Kit

BRIT가 파트너에 제공하는 구성:

| # | 구성 | 내용 |
|---|---|---|
| ① | JavaScript SDK | Hosted UI 열기 · 계정 연결 유도 · 처리 상태 반환 |
| ② | 서버 연동 API 명세 | 거래 세션 생성 · Operations · 결과 조회 |
| ③ | Webhook | 완료·실패 통지 (서명·재시도) |
| ④ | 샘플 서버 패키지 | NestJS/Express 멱등·서명 검증 예제 (**추천**) |
| ⑤ | Sandbox | 정상·중복·타임아웃·장애 복구 검증 |

샘플 패키지는 업체 포인트 테이블에 연결하는 부분만 바꾸면 되도록 제공한다.  
단, 업체 트랜잭션과 **직접 결합**되어야 하며, 패키지 설치만으로 자동 정합성이 보장되지는 않는다.

#### 6.5.7 파트너가 실제로 하는 일

| 작업 | 업체 | BRIT |
|---|---|---|
| Client ID 발급 | 발급 신청 | 발급·권한 설정 |
| SDK 설치 | 스크립트 또는 NPM | SDK 제공 |
| 거래 세션 생성 | 백엔드에서 BRIT 호출 | 검증·세션 발급 |
| 충전·환전 버튼 | `openCharge` / `openRedeem` | Hosted UI |
| 사용자 로그인·PIN | 구현 불필요 | 전담 |
| MS 잔액·Lot | 구현 불필요 | 전담 |
| 업체 포인트 지급·차감 | Operations API 1개 | 요청·검증 |
| 업체 포인트 처리 조회 | Operations 조회 1개 | 자동 대사 |
| 거래 완료 통지 | Webhook 수신 | 서명·재시도 |
| 수수료·정산서 | 조회·입금 | 계산·생성·확정 |
| P2P 매칭 | 구현 불필요 · **SDK에 넣지 않음** | BRIT 플랫폼·법인 계정 |

#### 6.5.8 연동 수준

| 수준 | 구성 | 대상 |
|---|---|---|
| **Standard (추천 / MVP)** | SDK + Operations 2개 + 세션 생성 + Webhook | 대부분 업체. B4 원칙에 맞음 |
| **Advanced (후속)** | 예약·확정 2단계 · 배치 대사 · 환불 · 한도 · 다중 자산 | 거래량·복잡도 높은 업체 |

업체 서버 API 없이 브라우저만으로 포인트를 지급·차감하는 구조는 허용하지 않는다.

#### 6.5.9 최종 정책 요약

| 구분 | 정책 |
|---|---|
| 설치 | CDN Script 또는 NPM |
| UI | BRIT Hosted UI (팝업 기본 · iframe 비기본) |
| 주요 함수 | `openCharge`, `openRedeem`, `getStatus` |
| 거래 세션 | 업체 백엔드가 생성 |
| 업체 연결 | 최초 실행 시 Hosted UI가 자동 유도 |
| PIN·자산 인증 | BRIT 전담 |
| 포인트 지급·차감 | 업체 백엔드 전담 |
| MS 원장·정산 | BRIT 전담 |
| 완료 기준 | 업체 결과 확인 + BRIT 원장 확정 |
| 실패·타임아웃 | BRIT Worker · Reconciliation |
| Webhook | 완료 후 상태 통지 |
| P2P | SDK와 분리 · BRIT 플랫폼 |
| 업체 법인 P2P | 별도 법인 계정·권한 (D21) |

**추천 한 줄:** 업체에는 `openCharge()`와 `openRedeem()`만 보여주고, 복잡한 일은 BRIT가 처리한다.  
자산 정합성을 위해 업체 백엔드에는 Operations(지급·차감·조회) 책임이 남는다.

---

## 7. Merchant Payment Intent

> **상태:** B3 CHARGE Intent + Embed PIN 구현. `@brit/sdk`(`openBritPay`)는 MC-P5 완료.  
> Sandbox 동기 전환 §17 `POST /v1/partner/exchanges/charge|redeem`은 PIN 없이 유지(검증용).

### 7.1 정의

`MerchantPaymentIntent`는 업체가 사용자에게 BRIT MS 충전을 요청하기 위해 생성하는 **일회성 거래 의도**다.

Intent는 실제 자산 이전 결과와 구분한다.

### 7.2 생성 주체

업체 백엔드.

### 7.3 필수 데이터 (구현 필드)

- `intentId`
- `partnerId` / `partnerClientId` (인증 Client에서 결정)
- `externalOrderId`
- `partnerUserKey`
- `exchangeType` — `CHARGE` \| `REDEEM` (**B5-1** · NOT NULL · 기존 행 CHARGE 백필 · 생성 후 변경 불가)
- `chargeAmountMs` / `feeAmountMs` / `totalDebitMs` — CHARGE: create 시 `amount` 생략이면 null(Embed lock 후 스냅샷). **REDEEM: create 시 amount 필수**
- `amountLockedAt` — create에 amount가 있거나 Embed lock 성공 시 설정
- `returnOrigin`
- `status` · `expiresAt` · `createdAt`
- `assetCode?` · `metadata?`
- (B5) 수수료 정책 스냅샷 필드 — create 시 고정 (§13.2)

업체 회원 식별자(`partnerUserKey`)는 업체 서버에서 인증한 값으로 고정한다.  
`exchangeType`에 따라 Scope `EXCHANGE_CHARGE` / `EXCHANGE_REDEEM`을 서비스에서 검증한다(본문 동적 Scope).

### 7.4 Intent 생성 API (B3 · SoT = §17)

인증: `X-Partner-Client-Id` + `X-Partner-Api-Secret` (SERVER, scope `EXCHANGE_CHARGE`)

```http
POST /v1/partner/payments/intents
```

Request (권장 · 금액은 Embed에서 확정):

```json
{
  "externalOrderId": "shop-order-991",
  "partnerUserKey": "A-123",
  "returnOrigin": "https://shop.example",
  "assetCode": "POINT",
  "metadata": {
    "productName": "게임 포인트 충전"
  }
}
```

`amount`는 **optional**. 넣으면 생성 시점에 즉시 lock(하위 호환).

Response (무금액):

```json
{
  "intentId": "mpi_xxx",
  "payUrl": "https://brit.app/embed-pay.html#intent=mpi_xxx",
  "chargeAmountMs": null,
  "feeAmountMs": null,
  "totalDebitMs": null,
  "status": "CREATED",
  "expiresAt": "2026-11-03T12:00:00Z",
  "expiresInSec": 600
}
```

업체는 인증된 Client로 결정된다. 팝업은 `payUrl`을 `openBritPay`로 연다.

#### Embed 금액 lock

```http
POST /v1/embed/intents/:id/lock
Authorization: Bearer <user JWT>
```

```json
{ "amount": "275000" }
```

- Intent `CREATED` · 미만료 · 링크된 사용자만
- 충전 가능 잔액(nonSellable) ≥ amount
- 수수료 스냅샷 후 `amount` / `totalDebit` / `fee*` / `amountLockedAt` 저장
- 동일 금액 재호출은 멱등. **다른 금액**이면 `PARTNER_PAYMENT_INTENT_AMOUNT_LOCKED`
- lock 후 `authorize` 가능. 미lock `authorize`는 거절

### 7.5 Intent 멱등성

- 같은 업체의 같은 `externalOrderId`는 동일 거래로 식별한다.
- 같은 주문번호에 `partnerUserKey` / `assetCode` / **확정 금액(또는 무금액)** 이 다르면 거절한다.
- Embed lock으로 금액이 정해진 뒤 다른 금액 lock은 거절한다.
- 이미 완료된 Intent는 다시 처리하지 않는다.
- HTTP 재시도는 기존 결과를 반환한다.

---

## 8. Merchant Payment 및 충전 프로세스

### 8.1 CHARGE 정의

사용자의 BRIT MS를 차감하고, 해당 업체가 관리하는 포인트를 지급한다.

**전제:** 1 MS = 1포인트 상당으로 가정한다.

### 8.2 정상 흐름

> **결정 (D18):** B4 공식 SoT는 **모델 A** — 업체 포인트 지급을 **확인한 뒤** MS를 확정 차감한다.  
> **B3**는 PoC/Sandbox(모델 B: MS 즉시 차감 → 업체 `confirm` 후행 적립). **운영 경로로 쓰지 않는다.**  
> Embed·PIN·`openBritPay`는 B3/B4 공통. B4는 `authorize` **이후** 자산 파이프만 교체한다. 코드 착수 전 문서 SoT.

| | B3 (PoC · 구현됨) | B4 (공식 · 미구현 · 모델 A) |
|---|---|---|
| PIN 후 | 동기 CHARGE로 MS **즉시 차감** | MS **잠금**만 |
| 업체 포인트 | 업체가 Intent `COMPLETED` 조회 후 `confirm` | BRIT가 업체 **credit API** 호출 |
| MS 확정 | authorize와 동일 요청 | 업체 지급 **성공 확정 후** |
| 실패 시 | 업체 미적립 → 재시도·환불 책임 | 실패 확정 시 **잠금 해제** / 불명은 대사 |
| Webhook | 없음 | 확정 **통지**(지급 실행 아님) |

**운영 원칙 (모델 A):** 업체 포인트 지급이 확정되지 않은 상태에서는 BRIT MS를 **확정 차감하지 않고**, 결과 불명일 때 **임의로 잠금 해제하지 않는다.**

#### 현재 구현 (B3/B4 Embed · 금액 Embed 확정)

| 단계 | 주체 | 처리 |
|---|---|---|
| 1 | 사용자 | 샵에서 「BRIT으로 충전」(금액 없음) |
| 2 | 업체 서버 | `POST /v1/partner/payments/intents` (**amount 생략**) → `payUrl` |
| 3 | 사용자 | `openBritPay` · 로그인 · **충전 가능 잔액 확인 · 금액 입력 · 확인 · lock · PIN** |
| 4 | BRIT | `authorize` → MS 잠금 + Outbox (B4) / PoC 동기 CHARGE(레거시) |
| 5 | 팝업 | `postMessage(BRIT_PAY_RESULT, …)` |
| 6 | 업체 서버 | Intent 조회(확정 `amount`) 후 **자사 포인트 원장** 적립 (샘플: `/api/charge/intents/:id/confirm`) |

하위 호환: create에 `amount`를 넣으면 3단계에서 금액 선택 UI를 건너뛴다.

B3에서는 BRIT 원장 완료와 업체 포인트 적립 시점이 어긋날 수 있다. 업체가 `confirm`·재조회로 맞춘다. 이 후행 적립을 B4 “보강”으로 취급하지 **않는다**.

#### 공식 목표 흐름 (B4 · 모델 A · 현재 SoT)

> **코드 SoT:** B4-1…6 구현. Embed `authorize` → 잠금+job → Worker CREDIT/STATUS → settle → Webhook Delivery · Admin 운영 대사.  
> B3 동기 CHARGE·`confirm`은 PoC로 남을 수 있으나 **제품 경로는 아래 표**다. Production Operations 게이트는 §8.9.

| 단계 | 주체 | 처리 | 데이터 |
|---|---|---|---|
| 1–3 | (B3와 동일까지 PIN 직전) | Intent · 연결 확인 · 팝업 | Intent |
| 4 | 사용자 | PIN 승인 | Intent |
| 5 | BRIT | Exchange 생성 + MS 잠금 · 지급 Outbox 기록 | `partner_exchanges` · lots · `partner_exchange_jobs` |
| 6 | BRIT Worker | 업체 포인트 **credit** 요청 (멱등 `exchangeId`) | `partner_exchange_attempts` · jobs Lease |
| 7 | 업체 | 포인트 지급 · 결과/거래번호 반환 | 업체 포인트 원장 |
| 8 | BRIT | 지급 **성공 확정** 시에만 MS 차감 · 업체 coin · 수수료 | Ledger · `partner_fee_accruals` · events |
| 9 | BRIT | Intent를 Exchange 확정에 **투영** (`COMPLETED`) | Intent |
| 10 | BRIT | 완료 Webhook Outbox · 전송 | `partner_webhook_deliveries` |

**Sandbox / Production:** Operations CREDIT·DEBIT 실호출 규칙은 §8.9.  
**대사 중:** Exchange가 `RECONCILIATION_REQUIRED`여도 외부 결과가 `SUCCEEDED`/`FAILED`로 확정되면 settle로 닫을 수 있다(증거 기반).

REDEEM(업체 포인트→MS)은 **B5**. B4는 CHARGE만 구현하되, Exchange·attempts 모델은 REDEEM과 대칭 확장 가능하게 둔다 (§12).

### 8.3 자산 책임

**BRIT 원장**
- 사용자 MS 잠금·확정 차감
- 업체 coin / MS 증감
- 수수료 accrual
- 전환 거래번호 (`partner_exchanges`) — **자산 처리의 유일한 기준(SoT)**

**업체 원장**
- 업체 회원의 포인트 증감 (BRIT credit 요청에 따른 실행)
- 동일 `exchangeId` 멱등 · 지급 결과·업체 거래번호 영속 보관 · 상태 조회

### 8.4 실패 복구

**B3 (PoC):** authorize 실패 → Intent `FAILED`. 성공 → 즉시 `COMPLETED`. 업체 `confirm` 실패는 업체가 Intent 재조회로 맞춘다.

**B4 (모델 A):**

| 상황 | 처리 |
|---|---|
| 업체 지급 **성공 확정** | MS 차감·수수료 확정 · Intent `COMPLETED` · Webhook |
| 업체 지급 **실패 확정** | MS 잠금 해제 · `FAILED_CONFIRMED` · 사용자 미완료 안내 |
| HTTP 5xx·타임아웃·연결 끊김 | **실패로 단정하지 않음** · `status` 조회 · 필요 시 `RECONCILIATION_REQUIRED` · **잠금 유지** |
| 성공 응답과 조회 결과 충돌 | 자동 unlock 금지 · 대사 |
| Webhook 미전달 | 거래 완료 유지 · 동일 `eventId` 재전송 |
| 완료 후 환불 요청 | 원거래 수정 금지 · 별도 보상 거래(B7) |
| 장기 불명 | 운영자 조사 (B4-6 Admin 대사) · 잠금 SLA는 운영 정책으로 별도 |

**폴링이 끝났다고 실패가 아니다.** Embed·SDK·Hosted UI가 Intent status를 일정 횟수 조회한 뒤에도 `COMPLETED`/`FAILED`가 아니면 **실패 UI로 닫지 않는다.** 서버 SoT는 `PAYMENT_PROCESSING`(또는 Exchange 비터미널)을 유지하고, 사용자는 **확인 중(pendingReview)** 안내만 본다. 잔액 복구를 약속하거나 창 닫기를 원장 취소로 해석하지 않는다.

#### Embed / SDK 결과 UX (CHARGE · REDEEM 공통)

| 외부/서버 | Embed에 보이는 것 | 하면 안 되는 것 |
|---|---|---|
| SUCCEEDED → Intent `COMPLETED` | 완료 안내 (Lottie 등) | — |
| FAILED 확정 → Intent `FAILED` | 실패 안내 | — |
| 타임아웃·5xx·폴링 중·장기 UNKNOWN | **확인 중 / 검토 중** (`pendingReview`) | 잔액 복구 약속, 실패로 닫기, `ERROR`/`FAILED` postMessage |
| 팝업 닫기 (처리 중·확인 중) | UI만 종료 · 부모에는 `PROCESSING`(또는 CLOSED) | 원장 취소·unlock로 해석 |

CHARGE와 REDEEM은 **같은 결과 상태 모델**(`processing` → `pendingReview` → `finished`/`failed`)을 쓴다. 차이는 Hold(CHARGE: MS 잠금) / Release(REDEEM: 포인트 차감 확인) 카피와 원장 방향뿐이다. REDEEM Embed 구현(B5)은 이 규칙을 재사용한다.

#### 운영 대사 (B4-6 · Admin)

brit-admin `/partners/reconciliations` · API `GET /admin/partners/reconciliations`.

| 조치 | Admin 경로 | 의미 |
|---|---|---|
| 큐·지표 | `GET …/reconciliations` · `…/metrics` | `RECONCILIATION_REQUIRED` · (선택) 장기 `PARTNER_PROCESSING`/`ASSET_LOCKED` · SUCCEEDED 미완료 우선 |
| 상세 | `GET …/:partnerId/exchanges/:exchangeId/recon` | Attempt·Job·Event·Delivery·ops notes |
| STATUS 재조회 | `POST …/exchanges/:exchangeId/sync-partner-result` | partner 소유 검증 · audit · ops note(`SYNC`) |
| 외부 확정 결과 반영 | `POST …/exchanges/:exchangeId/settle` | `settleIfTerminal`만 · SUCCEEDED/FAILED 증거 있을 때만 · **강제 완료/unlock 금지** |
| 메모 | `POST …/exchanges/:exchangeId/ops-notes` | `partner_exchange_ops_notes` · audit |
| Webhook 재전송 | `POST …/webhook-deliveries/:deliveryId/retry` | Delivery만 `PENDING` 재큐 · **원장 불변** |

**금지:** 증거 없는 force-complete/unlock, 임의 MS 보정 Ledger, Production CREDIT 게이트 우회.

### 8.5 모델 A 계약 — 업체 필수 API (B4)

BRIT가 지급을 주도하려면 제휴 업체가 다음을 **지원**해야 한다. 미지원 시 B4 연동 대상이 아니며 B3 Sandbox만 가능하다.  
파트너 공개 경로·페이로드 예시는 §6.5.4 **Operations API**와 동일하다.

| 업체 기능 | 표준 경로(권장) | 필수 | 목적 |
|---|---|---|---|
| 포인트 **CREDIT / DEBIT** | `POST /brit/operations` | 필수 | BRIT 요청에 따라 지급·차감 실행 |
| 처리 **status** 조회 | `GET /brit/operations/:exchangeId` | 필수 | 응답 유실·타임아웃 복구 |
| 멱등 키 (`exchangeId`) | body / path | 필수 | 동일 요청 중복 지급·차감 방지 · 최초 결과 재반환 |
| 업체 거래번호 보존 | `partnerTransactionId` | 필수 | BRIT Exchange와 지급 이력 연결 |
| Webhook 수신 | 업체 webhook URL | B4 완료 시 필수 | 확정 결과 **통지**(지급 실행 아님) |

- `operation`: CHARGE → `CREDIT`, REDEEM → `DEBIT` (§6.5.4).
- **HTTP 응답 성공 ≠ 지급 확정.** 확정 근거는 업체의 영속 지급 기록(+ 조회).
- **타임아웃 ≠ 지급 실패.** 미지급이 **확정**될 때만 잠금 해제.
- `NOT_FOUND`만으로 실패 단정 금지 (§6.5.4).
- B3 샘플의 `confirm`(당겨받기)만으로는 모델 A를 증명할 수 없다. B4 샘플은 BRIT가 호출하는 Operations 엔드포인트를 제공한다.

### 8.6 책임·상태 SoT · Outbox

| 도메인 | 책임 |
|---|---|
| `MerchantPaymentIntent` | 사용자 승인·유효기간·승인 전 취소. `COMPLETED`는 Exchange 확정에 **투영** |
| `partner_exchanges` | **자산 SoT** — 잠금·업체 처리·확정·실패·대사 |
| `partner_exchange_coin_lots` | MS 잠금·소비 |
| `partner_exchange_attempts` | 업체 credit/status 호출 이력 |
| `partner_exchange_events` | 상태 변경 이력 |
| `partner_webhook_deliveries` | 통지 전송 대기·성공·재시도·최종 실패 (`eventId`+client 유니크) |
| `MerchantReconciliation` | 결과 불명 거래의 복구 작업 |

**Outbox:** MS 잠금 트랜잭션과 `partner_exchange_jobs`(CREDIT) 기록을 **함께 커밋**한다. Attempt는 호출 이력만, job은 재시도·Lease·다음 실행을 담당한다. 불명·타임아웃 시 Worker는 신규 CREDIT보다 STATUS를 우선한다. 완료 원장 트랜잭션과 Webhook Outbox(B4-5)도 **함께 커밋**한다. 서버 중단 후 Worker가 이어서 처리한다.

`MerchantPayment` 독립 거래 루트는 **만들지 않는다** (§16.2 · D3·D18).

### 8.7 공통 오케스트레이션 경계 (CHARGE · REDEEM)

> **목적:** B5 전에 **이름·책임만** 고정한다. 대규모 클래스 추출은 B5와 함께해도 된다.  
> **상태:** 설계 SoT. 현행 코드는 CHARGE 경로(`beginChargeLock` · CREDIT job · `settleIfTerminal`)가 이 경계를 구현한다.

```text
PartnerExchangeOrchestrator (공통 흐름)
  onApproved(intent)
    → hold(adapter)          # 자산 확보
    → enqueue partnerOp      # Outbox job
  onPartnerTerminal(exchange, SUCCEEDED | FAILED)
    → settle | release
  onPartnerUnknown(exchange)
    → STATUS 우선 · escalate(RECONCILIATION_REQUIRED)
    → unlock / MS 복구 약속 금지 (§8.4)
```

| Adapter | hold | partnerOp | settle (SUCCEEDED) | release (FAILED 확정) |
|---|---|---|---|---|
| **ChargeAdapter** (B4 구현) | 사용자 MS lock (`nonSellable`) → Exchange `ASSET_LOCKED` | `CREDIT` | lock 소비 · 업체 coin+ · fee · Intent `COMPLETED` | MS unlock · Intent `FAILED` |
| **RedeemAdapter** (B5 · 확정) | 업체 `partner_coin_wallets` **여력 원자 예약**(`locked_balance`↑) → Exchange `ASSET_LOCKED`. **사용자 MS는 잠그지 않음·미지급** | `DEBIT` | 예약 소진(`available`− · `locked`−) · 사용자 MS credit(`PARTNER_REDEEM`) · fee · Intent `COMPLETED` | **외부 DEBIT 전·FAILED 확정:** 예약 해제(`locked`−) · Intent `FAILED`. **외부 DEBIT 성공 후 내부 오류:** FAILED로 닫지 않음 · 예약 유지 · 재시도/대사. **UNKNOWN:** 예약 유지 · MS 미지급 |

**Redeem hold 여력 (B5-0 · v1.6 확정)**

```text
가용 환전 여력(redeemable) = available_balance + credit_limit - locked_balance

beginRedeemHold (지갑 FOR UPDATE):
  여력 < amount → 거절 (예약·Exchange·Job 없음)
  locked_balance += amount   # 여력 예약. 사용자 MS lot 잠금이 아님
  ledger lockedDelta = +amount
  Exchange ASSET_LOCKED + DEBIT job (동일 TX)
```

- **`partner_coin_wallets.locked_balance` ≠ 사용자 MS 잠금.** 업체 **환전 가능 한도의 예약**이다. 사용자 coin `locked`와 이름이 같아도 의미가 다르다 (§12.4·§12.7).
- 현행 유동성 = **신용 한도형(§12.4)**. 한도 예약 ≠ BRIT 실준비금(D19/D20).
- `ASSET_LOCKED`는 **실제 hold(CHARGE: MS lock / REDEEM: 여력 예약)가 커밋된 뒤에만** 쓴다.
- B5를 ChargeAdapter의 단순 반대로 구현하지 않는다. 필수 보완 3가지는 **§12.7**(공통 지갑 규칙) · **§12.6.8**(예약 생명주기·원장) · 위 용어 구분.
- CHARGE 상세는 **§8.8**. REDEEM 상세는 **§12.6**.

**공통 규칙**

- UI/SDK 결과 모델은 §8.4 Embed UX와 동일 (`processing` → `pendingReview` → `finished`/`failed`).
- HTTP 타임아웃·5xx·파싱 실패 = **UNKNOWN** ≠ FAILED. STATUS·대사만.
- Intent는 승인·만료·투영. **자산 SoT는 `partner_exchanges`**.
- 연결 해제(`revoke`)는 진행 중 Exchange/Intent가 있으면 거절 (§5.4).
- `COMPLETED` postMessage/Webhook은 **settle 완료 후**만. 업체 CREDIT/DEBIT 성공만으로 완료 신호를 내지 않는다.

### 8.8 CHARGE 자산 확보·동시성·실패 상세 (B4 제품 경로)

> **목적:** REDEEM(B5)과 같은 수준으로 CHARGE의 hold·외부 호출·settle을 검토할 수 있게 한다.  
> **코드 SoT:** `lockAmount` → `authorize` → `beginChargeLock` → CREDIT Worker → `settleIfTerminal`.  
> Sandbox 동기 `POST /exchanges/charge`·B3 `confirm` 후행 적립은 PoC이며 아래 제품 경로와 **자산 순서가 다르다.**

#### 8.8.1 제품 경로 단계별 자산 상태

| 단계 | API / 주체 | Intent | Exchange | 사용자 MS | 업체 coin | 업체 포인트(외부) |
|---|---|---|---|---|---|---|
| Intent create | `POST …/payments/intents` (amount 생략 가능) | `CREATED` | — | 변화 없음 | 변화 없음 | — |
| 금액 확정 | Embed `POST …/lock` (`lockAmount`) | `CREATED` + amount 고정 | — | **아직 잠금 없음** (잔액 사전검사만) | — | — |
| PIN 승인 | Embed `authorize` | `PAYMENT_PROCESSING` | 생성 중 | — | — | — |
| Hold | `beginChargeLock` (동일 승인 TX 경로) | `PAYMENT_PROCESSING` | `ASSET_LOCKED` | **nonSellable → locked** (`partner_exchange_coin_lots`) | 변화 없음 | 미지급 |
| Outbox | 동일 TX | — | + CREDIT job | 잠금 유지 | — | — |
| 외부 CREDIT | Worker → `POST /brit/operations` | — | `PARTNER_PROCESSING` | 잠금 유지 | 변화 없음 | 업체 원장 적립 시도 |
| Settle SUCCEEDED | `settleIfTerminal` | `COMPLETED` | `COMPLETED` | **locked 소비(확정 차감)** | **available+** | 지급 확정 |
| Settle FAILED | 외부 실패 확정 | `FAILED` | `FAILED_CONFIRMED` | **unlock** | 변화 없음 | 미지급 확정 |
| UNKNOWN | 5xx·타임아웃·조회 불명 | `PAYMENT_PROCESSING` 유지 | `RECONCILIATION_REQUIRED` 가능 | **잠금 유지** | 변화 없음 | 불명 |

핵심: CHARGE는 **외부 CREDIT보다 먼저** 사용자 MS를 잠근다. 따라서 “업체 포인트만 주고 BRIT MS는 안 깎인” 상태보다, “MS는 잠겼는데 업체 포인트가 안 간” 상태가 기본 실패 모드다. 후자는 unlock/대사로 복구 가능하고, 전자(포인트만 지급)는 모델 A에서 의도적으로 막는다.

#### 8.8.2 `beginChargeLock` 책임 (원자)

```text
BEGIN TRANSACTION
  1. partner ACTIVE · link ACTIVE · user ACTIVE
  2. idempotencyKey(intent:{intentId}) 중복 → 기존 Exchange 반환 (+ in-flight면 CREDIT job 보장)
  3. Exchange(REQUESTED) 생성
  4. lockNonSellableInTransaction(user, amount)  # 부족 시 전체 롤백
  5. partner_exchange_coin_lots 기록
  6. Exchange → ASSET_LOCKED
  7. enqueue CREDIT job (동일 TX)
COMMIT
```

- 잠금 실패(잔액 부족) 시 Exchange·Job·Intent 확정이 남지 않도록 롤백한다. Intent는 authorize 경로에서 `FAILED` 등으로 정리한다(구현: beginChargeLock throw → Intent FAILED).
- **수수료 accrual·업체 coin+·MS 확정 차감은 hold에 없다.** settle SUCCEEDED에서만.

#### 8.8.3 동시성 — CHARGE가 안전한 이유 / 남는 리스크

**이미 막히는 것**

| 시나리오 | 방어 |
|---|---|
| 동일 Intent PIN 재호출 | Intent 상태·`authorizedUserId` · Exchange `idempotencyKey=intent:{id}` |
| 동일 `externalOrderId` 재생성 | Intent `(partnerId, externalOrderId)` 멱등 · 금액/키 불일치 시 conflict |
| 같은 사용자 두 Intent가 잔액 초과 CHARGE | 각 hold의 `lockNonSellable`이 Lot/잔액을 직렬화. 두 번째가 부족하면 롤백 |
| CREDIT 중복 호출 | 업체 `exchangeId` 멱등 · Attempt 이력 · Job Lease |
| CREDIT 성공 응답 유실 후 재시도 | STATUS 우선 · 최초 결과 재반환 |

**의도적으로 잠금을 유지하는 것 (실패로 단정 금지)**

| 시나리오 | 처리 |
|---|---|
| CREDIT HTTP 타임아웃 | UNKNOWN · STATUS · 잠금 유지 |
| CREDIT 200이지만 STATUS와 충돌 | 자동 unlock 금지 · 대사 |
| settle 직전 BRIT DB 장애 (외부는 SUCCEEDED) | 잠금 유지 · settle 재시도. **unlock로 “복구”하지 않음** |

**CHARGE에서 남는 검토 포인트 (REDEEM과 대칭으로 볼 것)**

1. **`lockAmount` ≠ MS 잠금.** Embed 금액 확정(`lockAmount`)은 Intent 필드만 고정한다. 이 구간과 PIN 사이에 다른 CHARGE/출금이 nonSellable을 소진하면 authorize/`beginChargeLock`에서 거절된다. UX상 “확인 화면까지 갔는데 PIN에서 잔액 부족”이 가능하며, **잔액을 PIN 직전·hold에서 다시 검사**하는 현재 구조가 맞다.
2. **외부 CREDIT 성공 후 settle 내부 실패.** MS는 아직 locked(가용 아님). 사용자는 잔액이 줄어 보이지만(잠금), 업체 포인트는 이미 받았을 수 있다. 복구는 **settle 재실행**(consume + 업체 coin+ + fee)이지 unlock이 아니다. 운영 대사(B4-6)가 이 큐를 본다.
3. **이중 적립 가드.** 샘플/레거시 `confirm`과 Operations CREDIT가 동시에 돌면 포인트가 두 번 올라갈 수 있다. B4는 `LEGACY_CONFIRM`/`BRIT_OPERATIONS` 이중 적립 차단을 둔다. 연동 업체는 **한 경로만** 써야 한다.
4. **Production Operations 게이트.** §8.9로 고정 — Intent 조기 차단 + Operations 방어선 + env 플래그.
5. **판매가능 비대칭(MC-P3).** CHARGE는 nonSellable만 잠근다. sellable만 가진 사용자는 잔액이 있어도 충전 실패. 정책은 §12.5 보류.

#### 8.8.4 CHARGE vs REDEEM — hold 대칭표

| | CHARGE (B4) | REDEEM (B5) |
|---|---|---|
| Hold 대상 | 사용자 MS (nonSellable → locked) | 업체 전환 여력 (`locked_balance` 예약) |
| Hold 시점 | PIN 직후 · 외부 CREDIT **전** | PIN 직후 · 외부 DEBIT **전** |
| 외부 op | `CREDIT` (포인트 +) | `DEBIT` (포인트 −) |
| Settle 성공 | MS lock 소비 · 업체 coin+ | 예약 소진 · 사용자 MS+ · 업체 coin− |
| Settle 실패 확정 (외부 전·미실행) | MS unlock | 예약 해제 |
| UNKNOWN / 외부 성공·내부 미확정 | MS 잠금 유지 · 미 unlock | 예약 유지 · **MS 미지급** |
| “외부만 성공·BRIT 미확정” 위험 | 포인트 지급됨 · MS는 잠금(소비 대기) | 포인트 차감됨 · MS 미지급 → **절대 단순 FAILED로 닫지 않음** |
| 한도/잔액 동시성 | 사용자 Lot 잠금으로 직렬화 | 업체 지갑 `FOR UPDATE` + `locked_balance`로 직렬화 |

REDEEM에서 “사전검사만 하고 외부 DEBIT 후 settle에서 한도 재검사”하면, 동시 요청이 둘 다 샵 DEBIT에 성공한 뒤 한쪽 settle만 거절될 수 있다. CHARGE가 안전한 이유는 **같은 실수를 MS 쪽에서 하지 않기 때문**(외부 전에 hold)이다. B5는 그 패턴을 업체 여력 예약으로 복제한다 (§12.6).

#### 8.8.5 CHARGE 검토 체크리스트 (운영·구현)

- [ ] PIN 전 `lockAmount`만으로 MS가 줄지 않는가
- [ ] `beginChargeLock`과 CREDIT job이 항상 같은 TX인가
- [ ] 잔액 부족 시 Exchange·Job이 커밋되지 않는가
- [ ] UNKNOWN에서 Embed/SDK가 `FAILED`/`ERROR`를 내지 않는가
- [ ] 외부 SUCCEEDED 후 내부 settle 실패 시 unlock하지 않는가
- [ ] 동일 `exchangeId` CREDIT 10회 → 포인트 1회만 증가하는가
- [ ] Intent `COMPLETED` = Exchange settle 완료와 일치하는가
- [ ] 연결 해제 시 in-flight CHARGE가 409로 막히는가 (§5.4)

### 8.9 Production CHARGE / REDEEM 게이트

> **목적:** 신규 Production 거래를 hold 전에 막고, 이미 승인·Hold된 건은 출시 플래그 OFF 후에도 실행·복구한다. 외부 사고 시에는 긴급중단으로 mutation만 멈춘다.  
> **코드:** `partner-production-exchange-gate.util` · Intent create/authorize · Operations CREDIT/DEBIT · Worker Job `PAUSED`.

| 계층 | 출시 플래그 OFF | 출시 플래그 ON | 긴급중단 ON |
|---|---|---|---|
| Intent **create** / PIN **authorize** | Production 403 (`*_NOT_ENABLED`) | 허용 | 403 (`OUTBOUND_MUTATION_PAUSED`) |
| Gate 3 **CREDIT/DEBIT** (Hold 완료) | **실행 허용** (출시 플래그 재검사 없음) | 동일 | skip → Job `PAUSED` · 잠금 유지 |
| **STATUS / settle** / Webhook | 출시 플래그와 독립 | 동일 | STATUS·증거 settle 유지 (mutation만 중단) |

**환경 변수** (truthy: `1` \| `true` \| `yes`)

- `PARTNER_PRODUCTION_CHARGE_ENABLED` — Production **신규** CHARGE Intent/PIN
- `PARTNER_PRODUCTION_REDEEM_ENABLED` — Production **신규** REDEEM Intent/PIN
- `PARTNER_OUTBOUND_MUTATION_PAUSED` — 외부 CREDIT/DEBIT **긴급 중단** (출시 플래그와 별개)

**규칙**

1. **Gate 1·2:** 신규 create/PIN만 출시 플래그(+긴급중단)로 막는다. hold 전 차단.
2. **Gate 3:** 출시 플래그를 다시 보지 않는다. Intent 연결·PIN 승인·Hold·타입·환경을 검증한 뒤 실행한다. `ASSET_LOCKED`만으로 통과하지 않는다.
3. **ON → Hold → OFF:** 이미 Hold된 Exchange의 최초 CREDIT/DEBIT은 계속 실행한다.
4. **긴급중단:** 미호출 Job은 `PAUSED`(STATUS_SYNC 루프 없음). 해제 시 `PENDING` 복귀. 자동 unlock/`FAILED` 금지.
5. **Sandbox**는 출시 플래그만 우회. HMAC·SSRF·권한은 유지.
6. **금지:** 출시 OFF만으로 unlock · 불명 건 FAILED · 출시 플래그와 긴급중단을 동일 목적으로 사용.

**개방 체크리스트 (운영)**

- [x] **TQ-3 완료** (§18.2) — Ops/게이트 자동 검증 (~~TQ-1~~ · ~~TQ-2~~ · ~~TQ-3~~)
- [ ] 업체 Operations HTTPS·공인 호스트·HMAC·멱등 검증 완료 — Brit 쪽 HMAC·멱등·결과 모름 복구는 **TQ-5 Sandbox E2E 완료**(§18.2.10). 업체별 운영 HTTPS·공인 호스트 확인은 남음
- [ ] Webhook Production URL 검증
- [ ] 해당 타입 출시 플래그만 ON · 긴급중단 OFF 확인
- [ ] 모니터링: Job `PAUSED` · `RECONCILIATION_REQUIRED` 큐

---

## 9. 상태 모델

### 9.1 Intent 상태

**B3 (구현):**

```text
CREATED
  ├─ (PIN) USER_AUTHORIZED → COMPLETED   # authorize 안 동기 CHARGE 성공
  ├─ (PIN 후 charge 실패) FAILED
  ├─ CANCELLED
  └─ EXPIRED
```

B3에서 `USER_AUTHORIZED`는 순간 상태이며, 성공 시 같은 요청에서 `COMPLETED`로 간다.

**B4 (목표):** PIN 승인 후 Intent는 Exchange가 진행 중임을 나타내는 상태(예: `PAYMENT_PROCESSING`)로 두고, **최종 `COMPLETED`/`FAILED`는 Exchange 확정에 투영**한다. Intent와 Exchange를 각각 임의로 바꾸어 불일치시키지 않는다.

### 9.2 `partner_exchanges` 상태 (B4 목표 · 자산 SoT)

별도 `MerchantPayment` 상태머신을 두지 않는다. Exchange가 자산 처리 SoT다.

```text
REQUESTED
  → ASSET_LOCKED                 # CHARGE: MS lock 완료 / REDEEM: 업체 여력 예약 완료 (§8.7)
  → PARTNER_PROCESSING           # 업체 CREDIT(CHARGE) 또는 DEBIT(REDEEM) / status
      ├─ COMPLETED
      ├─ FAILED_CONFIRMED
      └─ RECONCILIATION_REQUIRED
```

`ASSET_LOCKED`는 **hold가 커밋된 상태**다. 예약·잠금 없이 “승인만 된” 단계에 쓰지 않는다.

B3는 Exchange를 authorize 안에서 곧바로 `COMPLETED`까지 닫는다.

### 9.3 상태 정책

- Intent는 만료 후 새로 승인할 수 없다. TTL은 **create 시점** 기준(기본 10분). Draft(미lock)도 동일.
- 사용자 PIN 승인 전(`CREATED`)에만 취소할 수 있다. **금액 lock 전·후 모두** `CREATED`면 취소 가능.
- `authorize`는 **금액 lock 완료**(`amount` + `amountLockedAt`)된 `CREATED`만 허용.
- B3/B4에서 완료·처리 중 Intent는 다시 CHARGE하지 않는다 (`idempotencyKey: intent:{id}`).
- `authorize`/`cancel`/`lock` API 오류: 만료 → `PARTNER_PAYMENT_INTENT_EXPIRED`, 금액 미확정 authorize → `PARTNER_PAYMENT_INTENT_AMOUNT_REQUIRED`, 다른 금액 재lock → `PARTNER_PAYMENT_INTENT_AMOUNT_LOCKED`, 그 외 비가역 → `PARTNER_PAYMENT_INTENT_NOT_AUTHORIZABLE`.
- 완료 후 취소는 별도 환불·보정 거래(B7).
- **B4:** Exchange가 생성된 뒤(자산 처리 진입) Intent **만료만으로 MS 잠금을 해제하지 않는다.**
- **B4:** Intent `COMPLETED`와 Exchange `COMPLETED`를 독립 판단하지 않는다. Exchange가 SoT.

---

## 10. Webhook

> **상태:** B4-5 · **구현**. `partner_webhook_deliveries` Outbox + Worker. Client `webhookUrl`·`WEBHOOK_SECRET`(암호 저장).  
> **D7 · D18:** Webhook은 **확정 결과 통지**. 업체 포인트 **지급 실행 수단이 아니다**(지급은 §8.5 credit).

### 10.1 목적

Webhook은 BRIT이 업체 서버에 거래의 **확정 결과** 또는 주요 상태 변경을 전달하는 서버 간 통지 수단이다.

| 구분 | 지급 API (credit/status) | 완료 Webhook |
|---|---|---|
| 방향 | BRIT → 업체 | BRIT → 업체 |
| 목적 | 포인트 지급 실행·조회 | 확정 결과 통지 |
| 실패 영향 | 자산 미확정·대사 가능 | **거래 완료 유지** |
| 재시도 키 | `exchangeId` | `eventId` |
| B3 `confirm`과의 관계 | B4에서 credit로 **대체** | B3에는 없음 · B4 통지 |

### 10.2 완료 이벤트 예시

```json
{
  "eventId": "evt_001",
  "event": "MERCHANT_PAYMENT_COMPLETED",
  "intentId": "mpi_xxx",
  "exchangeId": "pex_xxx",
  "exchangeNumber": "CH-…",
  "externalOrderId": "shop-order-991",
  "amount": "50000",
  "partnerUserKey": "A-123",
  "partnerTransactionId": "ptx_…",
  "completedAt": "2026-11-03T12:00:00Z",
  "failureCode": null
}
```

`eventId`는 `partner_exchange_events.id`이며 재시도마다 바뀌지 않는다.  
업체는 BRIT 사용자 실명·전화번호를 받지 않는다.  
회원 식별은 `externalOrderId`·자체 주문 기록. 수신 시 BRIT 거래 조회 API로 상태를 재확인한다.

### 10.3 보안

- **HMAC-SHA256** · 서명 입력: `` `${timestamp}.${rawBody}` `` (Unix 초 · JSON 본문 원문)
- 헤더: `X-Brit-Timestamp`, `X-Brit-Signature`(hex), `X-Brit-Key-Id`, `X-Brit-Event-Id`
- Operations HMAC(canonical 다줄)과 **별도 계약**. Webhook은 위 형식을 쓴다.
- `eventId` 기반 중복 방지 · HTTPS(Production) · `WEBHOOK_SECRET` 회전 API
- **기존 Client:** B4-5 이전 발급분은 해시만 있어 서명 불가. Admin에서 webhook secret을 **재발급·회전**한 뒤 업체 `.env`에 원문을 넣어야 한다.
- **키 회전 유예 (2026-12-10):** API Secret·Webhook Secret·Operations 서명 키를 회전해도 이전 키를 바로 폐기하지 않는다. 24시간 동안 이전 키를 함께 인정한다(`expires_at`). 그동안 Webhook·Operations 요청에는 이전 키 서명 `X-Brit-Signature-Previous`·`X-Brit-Key-Id-Previous`를 함께 보낸다. 업체 검증기는 `X-Brit-Signature`·`X-Brit-Signature-Previous` 중 하나만 맞아도 통과시킨다. 회전 응답의 `previousKeyExpiresAt`이 유예가 끝나는 시각이다.
- **전송 규칙 (2026-12-10):** 리다이렉트(3xx)는 따라가지 않고 `WEBHOOK_REDIRECT_NOT_ALLOWED`로 실패 처리한다. 보내기 직전에 URL 안전성을 다시 검사하고, 통과하지 못하면 Delivery를 `SKIPPED`(`WEBHOOK_URL_UNSAFE`)로 멈춘다.
- **테스트 전송:** `POST /v1/admin/partners/:partnerId/clients/:id/webhook-test` · `POST /v1/partner/clients/:id/webhook-test`(OWNER). 실제와 같은 서명으로 `{ event: "WEBHOOK_TEST", test: true }`를 한 번 보낸다. 업체는 2xx만 응답하면 된다. Delivery·원장은 바뀌지 않는다.

### 10.4 전송 정책

- 실패 시 재시도. 같은 `eventId` 중복 수신에도 안전해야 한다.
- Webhook 전송 실패가 이미 완료된 자산 거래를 **취소하지 않는다.**
- 완료 트랜잭션과 Webhook Outbox를 **함께 커밋**한다 (§8.6). Event Scanner가 누락 Delivery를 백필한다.

---

## 11. 팝업 `postMessage` 통신

기본 채널은 **팝업 + `window.opener.postMessage`** 다 (§5.0·§6.3). iframe은 비기본.

> **B3:** PIN 직후 `COMPLETED`를 보낼 수 있다.  
> **B4 / 최종 DX (§6.5):** PIN 직후는 처리 중일 수 있다. Hosted UI / `openCharge`·`openRedeem`는 `PROCESSING` 후 최종 `COMPLETED`/`FAILED`를 전달한다.  
> 실패 미확정·결과 불명은 `FAILED`가 아니라 `PROCESSING`을 유지한다. (`CANCELLED`/`ERROR`는 B3 호환으로 남을 수 있으나 파트너 가이드는 세 상태로 단순화한다.)

### 11.1 완료 메시지 (구현)

```javascript
// brit-front Embed → 업체 창 (returnOrigin만)
opener.postMessage(
  {
    type: "BRIT_PAY_RESULT",
    status: "COMPLETED", // | "CANCELLED" | "ERROR"
    intentId: "mpi_xxx",
    errorCode: undefined
  },
  returnOrigin
);
```

### 11.2 메시지 종류 (B3)

| `type` / `status` | 의미 |
|---|---|
| `BRIT_PAY_RESULT` / `COMPLETED` | BRIT Intent·동기 CHARGE 완료 |
| `BRIT_PAY_RESULT` / `CANCELLED` | 사용자 취소 |
| `BRIT_PAY_RESULT` / `ERROR` | 오류 (`errorCode` 선택) |

연결 팝업은 별도 `BRIT_LINK_RESULT`를 쓴다.

### 11.3 원칙

- BRIT은 Intent에 등록된 `returnOrigin`으로만 메시지를 보낸다.
- SDK(`openCharge` / 현재 `openBritPay`)는 Origin·Source를 검증한다.
- `postMessage` / `onResult`는 UI 신호다. **실제 완료는 업체 서버↔BRIT 기록**(Intent/Exchange 조회 · Operations · Webhook)으로 판단한다.

---

## 12. REDEEM — 업체 포인트 환전

> **구현 상태:** Sandbox **서버 동기** `POST /v1/partner/exchanges/redeem` 는 구현됨 (§17).  
> Embed 승인 UI·비동기 Intent 환전은 **B5** (슬라이스 B5-0…5 · §18). B4 CHARGE(모델 A)와 **같은 Exchange·attempts 골격**으로 확장하되, 자산 순서는 반대(업체 포인트 DEBIT 확인 → MS 지급)다 (§8.2·§8.7·§8.8).  
> **B5-0 확정:** 신용 한도형(§12.4) 유지 · hold에서 `locked_balance` **원자 예약** · `ASSET_LOCKED` = 예약 완료 · UNKNOWN/외부 DEBIT 성공 후 내부 실패 시 MS 미지급·단순 FAILED 금지.

### 12.1 정의

업체 포인트를 차감하고 BRIT MS로 전환한다.

### 12.2 정상 흐름 (제품 · B5 목표)

| 단계 | 주체 | 처리 |
|---|---|---|
| 1 | 사용자·업체 | 업체 사이트에서 환전 금액 선택. **업체 서버가 자사 포인트 잔액·금액을 검증** |
| 2 | 업체 서버 | `POST …/payments/intents` · `exchangeType=REDEEM` · **amount 필수** · Scope `EXCHANGE_REDEEM` · 수수료 정책 **스냅샷(create 시)** |
| 3 | 사용자 | Embed 로그인·연결·**고정 금액 확인**·PIN (금액 재선택 UI 없음 — D3) |
| 4 | BRIT | `beginRedeemHold` — 업체 여력 **원자 예약** · Exchange `ASSET_LOCKED` · DEBIT job · Intent `PAYMENT_PROCESSING`. **사용자 MS 미지급** |
| 5 | BRIT Worker | 업체 `DEBIT` (멱등 `exchangeId`) |
| 6 | 업체 | 포인트 차감 · 결과/거래번호 반환 |
| 7 | BRIT settle | DEBIT **성공 확정** 시에만 예약 소진 + 사용자 MS credit + fee · Intent `COMPLETED` · Webhook |
| 8 | SDK | `COMPLETED`는 **7번 settle 후**만 (§8.4) |

동기 Sandbox `POST /exchanges/redeem`는 한 TX에서 업체 coin debit → 사용자 MS credit이며, Embed/Outbox가 없다. 제품 경로로 쓰지 않는다.

### 12.3 기존 BRIT 원장 연결

환전으로 지급된 MS는 `PARTNER_REDEEM` 출처 Lot으로 관리하는 방안을 유지한다.

기존 정책에 따라 판매 가능 자산으로 취급할 수 있다.

단, 업체의 지급 의무와 Coin 공급·발행 근거를 별도로 검증해야 한다.

### 12.4 업체 마이너스 한도 (확정·구현됨 · 한도형)

> **용어:** `partner_coin_wallets.available_balance`는 **업체 전환 순잔액**(CHARGE+/REDEEM−)이다.  
> 법인이 P2P에 쓸 **소유 MS 지갑이 아니다.** 순잔액 +N ≠ 판매 가능 MS +N. (`brit-ecosystem-v1` §3)

#### 필드 의미 (v1.6 · 필수)

| 필드 | 의미 | 아닌 것 |
|---|---|---|
| `available_balance` | CHARGE로 +, REDEEM 확정으로 − 되는 **전환 순잔액** | 법인 P2P 판매 MS · 실물 준비금 |
| `credit_limit` | 순잔액이 내려갈 수 있는 바닥(`available >= -credit_limit`) | 사용자에게 지급할 MS 재고 |
| `locked_balance` | **진행 중 REDEEM이 선점한 환전 여력** (B5 hold) | 사용자 MS lot 잠금 · 업체 “보유 MS” 잠금 |

```text
redeemable(표시·판정 공통) = available_balance + credit_limit - locked_balance
```

> **코드 갭 (B5-1에서 수정):** 현행 `PartnerCoinService.debitAvailable`·`remainingCredit`(`toSummary`)은 `locked_balance`를 **무시**한다.  
> 예약만 넣고 debit API를 그대로 두면 동기 REDEEM·다른 차감이 한도를 **이중 사용**할 수 있다. B5-1은 §12.7 공식으로 통일한다.

| 항목 | 정책 |
|---|---|
| 단위 | 업체별 `credit_limit` (MS 최소단위, 0 이상 정수) |
| 기본값 | `0` — 한도 없으면 음수 잔액 REDEEM 불가 |
| 판정 (모든 REDEEM 차감·예약) | `redeemable >= amount` · 확정 후 `available >= -credit_limit` |
| 예약 (B5 hold) | `locked_balance += amount` + ledger `lockedDelta` (새 exposure 테이블 불필요) |
| 초과 시 | `409 PARTNER_CREDIT_LIMIT_EXCEEDED`. hold 전 → Exchange/Job 없음 |
| CHARGE | `available`만 증가(여력↑). 법인 P2P MS 자동 증가 없음 |
| 한도 하향 | `available >= -newLimit` 유지. **진행 중 `locked`가 새 redeemable을 깨면 거절**(§12.7) |
| 변경 | Admin `PATCH …/wallet/credit-limit` · 감사 `UPDATE_PARTNER_CREDIT_LIMIT` |

**유동성 (B5 범위):** 신용 한도형. hold = 한도 **여력 예약**만.  
**D19/D20 (별 트랙):** 수수료 ≠ 원금 담보. 실준비금형은 B5 비범위.

### 12.5 충전·환전 판매 가능 여부 비대칭 (미결정 · 보류 MC-P3)

> **상태:** 상의 후 결정. 코드 변경 없음. 백로그 `MC-P3`.

현재 동작:

- CHARGE: 사용자 **판매 불가(nonSellable)** MS만 차감한다 (`debitNonSellable`).
- REDEEM: 사용자에게 **판매 가능(sellable)** MS로 지급한다 (`PARTNER_REDEEM` Lot).

문제:

- 판매 불가 MS로 충전한 뒤 같은 금액을 환전하면 판매 가능 MS로 바뀐다. P2P 판매 제한을 우회하는 경로가 된다.
- 판매 가능 MS만 가진 사용자는 잔액이 있어도 CHARGE가 `COIN_BALANCE_INSUFFICIENT`로 실패한다.

대안 (택1, 정책 결정 필요):

1. CHARGE는 판매 불가 → 판매 가능 순서로 차감하고, REDEEM은 판매 불가로 지급한다. 우회 경로를 막지만 §12.3·ERD의 `PARTNER_REDEEM = sellable` 정책을 바꿔야 한다.
2. CHARGE 차감 순서만 바꾸고 REDEEM은 판매 가능 지급을 유지한다. 충전 실패는 해결되지만 우회 경로는 남는다.
3. CHARGE 때 쓴 판매 불가 금액을 사용자·업체별로 기록하고, REDEEM 때 그만큼은 판매 불가로 되돌려 지급한다. 정확하지만 별도 원장이 필요하다.

### 12.6 REDEEM hold·동시성·실패 정책 (B5-0 확정)

> CHARGE 대칭 서술: §8.8. 여기서는 비동기 REDEEM만 다룬다.

#### 12.6.1 왜 “사전검사 + settle 재검사”만으로는 부족한가

```text
(잘못된 순서)
PIN → 한도 사전검사만 → Exchange → 업체 DEBIT → settle에서 한도 재검사 → MS 지급
```

한도 여력 100k에 A·B가 각 80k를 동시에 요청하면, 둘 다 사전검사를 통과한 뒤 **둘 다 샵 포인트 DEBIT에 성공**하고, settle에서 한쪽만 한도 초과로 거절될 수 있다.  
이때 거절된 쪽은 **업체 포인트는 빠졌는데 BRIT MS는 없음**이 된다. 업체 지갑 `FOR UPDATE`는 settle 시점에만 걸려 있으면 이미 늦다.

#### 12.6.2 확정 순서 (CHARGE와 대칭)

```text
PIN
  → beginRedeemHold: 지갑 FOR UPDATE · 여력 검사 · locked_balance += amount
       · Exchange ASSET_LOCKED · DEBIT job   (동일 TX)
  → Worker: 업체 DEBIT
  → settle SUCCEEDED: available− · locked− · 사용자 MS+ · fee · Intent COMPLETED
  → settle FAILED(외부 미차감 확정): locked− · Intent FAILED · MS 미지급
  → UNKNOWN / 외부 차감 성공·내부 미확정: locked 유지 · MS 미지급 · STATUS/대사 · FAILED로 닫지 않음
```

#### 12.6.3 `beginRedeemHold` 책임 (원자 · B5-1)

```text
BEGIN TRANSACTION
  1. Intent 상태·exchangeType=REDEEM · Scope
  2. user ACTIVE · link ACTIVE
  3. 지갑 ensure + pessimistic_write
  4. redeemable = available + credit_limit - locked  ≥ amount
  5. locked_balance += amount
  6. ledger: lockedDelta = +amount (REDEEM_RESERVE)
  7. Exchange(REDEEM) ASSET_LOCKED
  8. enqueue DEBIT job
  9. Intent PAYMENT_PROCESSING
COMMIT
```

- 예약 실패 시 Exchange·Job·예약·ledger가 모두 롤백된다.
- **사용자 MS credit은 hold에 없다** (B5-3 settle). 예약 ≠ MS 지급 보장의 완료.
- `ASSET_LOCKED` = 업체 여력 예약 완료. MS lot 잠금이 아니다.

#### 12.6.4 실패·취소 세분화

| 상황 | 처리 |
|---|---|
| Intent create 전 요청 오류 · amount 누락 · Scope 없음 | 생성 거절 |
| PIN 실패 | 승인 전 유지 · 예약 없음 |
| hold 한도 부족 | 거절 · 예약·Exchange 없음 |
| hold TX DB 오류 | 롤백 · 재시도 가능 |
| 외부 DEBIT 전 취소(정책 허용 시) | 예약 해제 후 실패 확정 |
| 외부 DEBIT UNKNOWN | 취소 확정 금지 · 예약 유지 |
| 외부 DEBIT FAILED 확정 | 예약 해제 · Intent FAILED |
| 외부 DEBIT SUCCEEDED 후 settle 내부 오류 | **FAILED 금지** · 예약 유지 · settle 재시도/대사 |

#### 12.6.5 Intent `exchangeType` · 멱등 (B5-1)

- `partner_payment_intents.exchange_type` = `CHARGE` \| `REDEEM` · NOT NULL · 기존 행 CHARGE 백필 · 생성 후 변경 불가.
- authorize는 타입별 `beginChargeLock` / `beginRedeemHold` 분기.
- `(partnerId, externalOrderId)` 동일·필드 일치 → 기존 Intent. 타입·금액·사용자 불일치 → 409.
- 수수료 정책 스냅샷: **Intent create 시 고정**. authorize는 검증만. accrual 확정은 settle.

#### 12.6.6 Job 게이트

- Job 타입 `CREDIT` / `DEBIT` 명시 분기. 기존 CHARGE Worker가 DEBIT을 CREDIT으로 처리하지 않는다.
- B5-1…5 코드 완료. **Production 신규 CHARGE·REDEEM**은 §8.9 게이트(Sandbox 또는 env 플래그). 진행 중 건 복구는 유지.

#### 12.6.7 B5 필수 테스트 (검증 수준 · v1.8)

> **표기:** Unit = Jest + mock/in-memory · **Int** = 실제 PostgreSQL · **E2E** = Intent→Ops→settle 전체.  
> Unit만 통과했다고 자산 불변식이 증명된 것으로 보지 않는다 (§18.2).  
> 코드 SoT: `brit-api/src/modules/partners/*.spec.ts` (2026-11 기준 점검).

| # | 시나리오 | Unit | Int | E2E | 비고 |
|---|---|---|---|---|---|
| 1 | CHARGE Intent 회귀 (create·lock·authorize) | ✅ 부분 | ✅ | ✅ | `partner-payment-intents.service.spec` · T5-a 실제 HTTP(업체 API·Embed) |
| 2 | REDEEM amount 누락 · Scope 없음 → 거절 | ✅ 부분 | ❌ | ❌ | amount 필수 Unit 있음 · Scope 단독 케이스 보강 권장 |
| 3 | 동일 `externalOrderId` 멱등 / 타입 불일치 409 | ✅ | ❌ | ❌ | |
| 4 | PIN → Exchange+Job · MS 미지급 · DEBIT 미실행 · `locked`↑ | ✅ 부분 | ✅ | ❌ | Int: `test:int` T1-c/f · Unit mock 원장 |
| 5 | PIN 중복 → Exchange·Job·예약 중복 없음 | ✅ 부분 | ✅ | ❌ | Int T1-c Service 멱등 · T1-f authorize 중복 · UNIQUE 23505 |
| 6 | 한도 부족 → 예약 없음 | ✅ | ✅ | ❌ | Int T1-d |
| 7 | 동시 REDEEM 2건 · 합계 한도 초과 | ⚠️ 순차만 | ✅ | ❌ | Int T1-a 이중 Connection Row Lock |
| 8 | hold TX 오류 → 예약·Exchange·Job·ledger 롤백 | ❌ | ✅ | ❌ | Int T1-b Trigger 실패 주입 · T1-g Intent `FAILED` |
| 9 | 예약 중 `debitAvailable`이 여력 이중 사용 금지 | ✅ | ❌ | ❌ | Map mock · Int로 재증명 권장 |
| 10 | `remainingCredit` = `available + credit_limit - locked` | ✅ | ❌ | ❌ | |
| 11 | settle SUCCEEDED → consume+MS+fee · 멱등 | ✅ | ❌ | ❌ | `partner-charge-settlement.service.spec` |
| 12 | settle FAILED → release만 · MS 미지급 | ✅ | ❌ | ❌ | |
| 13 | 소유/증거 불일치 → RECON · locked 미가로채기 | ✅ | ❌ | ❌ | |
| 14 | 외부 SUCCEEDED 직후 settle 내부 실패 → **FAILED 금지·예약 유지** | ✅ | ✅ | ❌ | **TQ-2 Done** · T2-a/b Int · Unit · E2E는 TQ-5 |
| 15 | UNKNOWN → 예약 유지 · settle no-op | ✅ 부분 | ✅ | ✅ | settleIfTerminal null · T5-c(업체 500)·T5-d(연결 끊김) → 잠금 유지·Webhook 없음 → STATUS로 확정 · 변경 호출 1회 |
| 16 | Production 게이트 OFF 거절 / ON 허용 · Ops 방어선 | ✅ | ❌ | ❌ | **TQ-3 Done** · Intent ON · Ops Attempt/skip · HMAC Contract |
| 17 | Worker DEBIT/STATUS 분기 · CREDIT 혼선 금지 | ✅ | ❌ | ❌ | Ops 본체는 mock |
| 18 | CHARGE/REDEEM 샘플·Embed 최종 완료 | — | ✅ | ✅ API | **TQ-5 Done** · T5-a…g (§18.2.10) · 실브라우저 팝업·샘플 샵 화면은 수동 QA(§19) |

#### 12.6.8 예약 생명주기 · 원장 (v1.6 · B4 MS lock과 대칭)

> 목적: **업체 포인트 DEBIT 성공 후**에도 BRIT가 MS 지급을 포기(단순 FAILED)하지 않도록, 예약의 유지·소진·해제를 B4 lock과 같은 규칙으로 고정한다.

| 단계 | `locked_balance` | 업체 ledger (개념 entry) | 사용자 MS | Intent / Exchange |
|---|---|---|---|---|
| `beginRedeemHold` | +amount | `lockedDelta=+amount` · `REDEEM_RESERVE` | 변화 없음 | `PAYMENT_PROCESSING` / `ASSET_LOCKED` |
| 외부 DEBIT 진행·UNKNOWN | **유지** | — | 미지급 | 비터미널 · STATUS/대사 |
| 외부 DEBIT FAILED 확정 | −amount | `lockedDelta=-amount` · `REDEEM_RESERVE_RELEASE` | 미지급 | Intent `FAILED` / `FAILED_CONFIRMED` |
| settle SUCCEEDED | −amount 와 함께 `available`−amount | `availableDelta=-` · `lockedDelta=-` · `REDEEM_RESERVE_CONSUME` 후 사용자 `PARTNER_REDEEM` credit | **지급** | 둘 다 `COMPLETED` · Webhook |
| 외부 SUCCEEDED · settle 내부 실패 | **유지** | settle 재시도 전까지 추가 release 없음 | 미지급 | **FAILED로 닫지 않음** · 대사 |
| 예약 ledger 없음·증거 불일치 | **유지**(타 Exchange locked 미소비) | consume/release 금지 | 미지급 | `RECONCILIATION_REQUIRED` |

**B5-3 소유 검증:** `locked_balance` 총액만으로 consume하지 않는다. 해당 Exchange의 `REDEEM_RESERVE` ledger(`referenceId=exchangeId`, 금액 일치, 미 consume/release)와 DEBIT Attempt 증거를 확인한 뒤에만 확정한다.

**금지**

- 예약만으로 SDK/`COMPLETED` 또는 “MS 지급 완료” 안내
- 외부 DEBIT 성공 증거를 본 뒤 한도/DB 오류를 이유로 예약 해제 + Intent FAILED
- hold 없이 `ASSET_LOCKED` 표기
- ledger에 `lockedDelta` 없이 `locked_balance`만 변경 (운영 대사 불가)
- 다른 Exchange가 예약한 `locked`를 가로채 consume

**B4 대칭**

| B4 CHARGE | B5 REDEEM |
|---|---|
| MS lock | 여력 reserve |
| consume on SUCCEEDED | consumeReserve + MS credit |
| unlock on FAILED 확정 | releaseReserve |
| UNKNOWN → lock 유지 | UNKNOWN → reserve 유지 |

### 12.7 업체 지갑 공통 동시성·한도 규칙 (v1.6 · B5-1 필수)

> B5를 ChargeAdapter의 반대만으로 구현하면 안 되는 **두 번째 이유:**  
> `partner_coin_wallets`는 REDEEM hold뿐 아니라 **CHARGE settle, 동기 REDEEM, Admin 한도 변경, (향후) 관리 보정**이 같은 행을 건드린다.  
> 경로마다 공식이 다르면 예약이 뚫린다.

#### 12.7.1 단일 공식 · 단일 잠금

```text
redeemable = available_balance + credit_limit - locked_balance

모든 잔액·한도·예약 변경:
  ensureWallet(partnerId) + pessimistic_write 후 수행
```

포털·Admin·API의 “추가 환전 가능액” 표시도 **동일 공식**을 쓴다. (`locked` 무시 금지)

#### 12.7.2 변이 API 계약 (B5-1에서 `PartnerCoinService`에 맞춤)

| 연산 | 효과 | 여력 검사 | ledger |
|---|---|---|---|
| `reserve(amount)` | `locked += amount` | `redeemable >= amount` | `lockedDelta=+` |
| `releaseReserve(amount)` | `locked -= amount` | locked 충분 | `lockedDelta=-` |
| `consumeReserve(amount)` | `available -= amount` · `locked -= amount` | 확정 후 `available >= -credit_limit` · locked 충분 | available·locked delta |
| `debitAvailable(amount)` | `available -= amount` (동기/레거시) | **`redeemable >= amount`** (locked 반영 · B5-1 수정) | `availableDelta=-` |
| `creditAvailable(amount)` | `available += amount` (CHARGE settle) | — | `availableDelta=+` |
| `updateCreditLimit(newLimit)` | `credit_limit = newLimit` | `available >= -newLimit` **그리고** 변경 후 `redeemable >= 0` (진행 중 예약이 새 한도를 초과하면 **거절**) | 감사 로그(기존) |

- 동기 Sandbox `POST /exchanges/redeem`도 B5-1 이후에는 **locked를 반영한** `debitAvailable`을 쓰거나, 가능하면 `reserve`→즉시 `consumeReserve`와 동일한 불변식을 만족해야 한다.
- **향후** Admin 잔액 보정·수동 지급 API가 추가되면 이 표에 연산을 추가하고, 임의로 `available`/`locked`를 공식 밖으로 바꾸지 않는다.

#### 12.7.3 경로별 상호작용

| 경로 | 지갑 영향 | 주의 |
|---|---|---|
| CHARGE settle | `creditAvailable` → 여력↑ | 진행 중 REDEEM 예약과 충돌 없음(여력만 증가). 같은 row 잠금으로 직렬화 |
| REDEEM hold | `reserve` | 외부 DEBIT **전** |
| REDEEM settle 성공 | `consumeReserve` + 사용자 MS+ | 한 TX |
| REDEEM 실패 확정 | `releaseReserve` | 외부 미차감 확정일 때만 |
| 동기 REDEEM | `debitAvailable`(여력에 locked 포함) | hold 없는 PoC. 제품 경로는 Embed+hold |
| Admin 한도 하향 | `updateCreditLimit` | 예약 중이면 새 redeemable이 음수가 되지 않게 거절 |
| (향후) Admin 보정 | TBD · §12.7.2 불변식 준수 | 증거 없는 강제 완료·unlock과 동일하게 금지 정신 유지 (§8.4) |

#### 12.7.4 B5를 단순 미러로 두면 안 되는 세 가지 (요약)

1. **`locked_balance` 의미:** 여력 예약이지 사용자 MS 잠금이 아니다 (§12.4).
2. **공통 한도 규칙:** CHARGE·REDEEM·Admin이 같은 `redeemable` 공식·지갑 잠금을 쓴다 (본 절).
3. **예약 생명주기·원장:** 포인트 차감 후 MS 지급을 포기하지 않도록 유지/소진/해제와 `lockedDelta`를 남긴다 (§12.6.8).

이 세 가지를 지키면 Intent → Hold → Outbox → Operations → Settlement 골격은 B4와 동일하게 두고 REDEEM만 확장할 수 있다.

---

## 13. 수수료 및 정산

> **주수익:** 완료된 CHARGE/REDEEM의 업체 계약 수수료.  
> **분리:** 수수료 정산 장부 ≠ 업체 전환 순잔액 ≠ (향후) 법인 P2P MS ≠ P2P 현금. (`brit-ecosystem-v1` §2–3)

### 13.1 수수료 정책

예정 속성:

```text
merchantId
exchangeType
commissionBps
fixedFeeMs
minFeeMs
maxFeeMs
feePayer
settlementCycle
effectiveFrom
effectiveTo
```

`commissionBps = 70`이면 수수료율은 0.7%다.

### 13.2 거래별 수수료 스냅샷

> **B5-0 확정:** Intent **create** 시 업체 수수료 정책을 스냅샷으로 고정한다. authorize는 스냅샷·Intent 유효성만 검증한다.  
> `partner_fee_accruals` **발생(ACCRUED)** 은 settle 성공(CHARGE/REDEEM 모두) 시에만.

완료된 거래에는 이후 수수료 정책 변경을 소급 적용하지 않는다.

### 13.3 정산 프로세스

> **구현(AD-7 B, 2026-12-11):** 계약은 `brit-api/docs/p0/p0-partner-admin-onboarding.md` §3.1.
> - 정산 주기·입금 기한은 수수료 정책이 아니라 **업체 정산 정책**이 가진다(기본 매일, 매주·매달·N일·수동, KST 기준 시간). 수수료 정책은 산정만.
> - 기간마다 **정산서** 1건(CHARGE·REDEEM 합산). 기간 전 발생했는데 아직 안 묶인 수수료(늦게 완료·무효로 풀림)는 다음 정산서에 **이월**로 따로 센다. 기존 정산서의 미납은 그 정산서에 남는다.
> - **입금**(USDT 기본·계좌이체)은 관리자가 BRIT 법인 계좌·지갑에서 확인한 뒤 등록하고 정산서에 **배분**한다. 부분·일괄 입금, 초과분은 미배분. 같은 체인 전송(네트워크+TXID+이벤트 번호)은 한 번만.
> - 무효·배분 취소·입금 확인 취소·반환 기록은 SYS_ADMIN, 사유 필수, 지우지 않고 이력으로 남긴다.
> - 업체 포털 정산 화면·체인/은행 API 자동 확인은 후속.

```text
완료된 Merchant Payment
  → 거래별 수수료 확정
  → 정산 대상 등록
  → 정산 기간 종료
  → 정산서 생성
  → BRIT 운영자 확인
  → 업체 청구
  → 입금 확인
  → 정산 완료
```

### 13.4 파트너 관리자 제공 정보

- 기간별 거래 건수
- 충전·환전 총액
- 거래별 수수료
- 확정 정산금
- 미납 금액
- 입금 완료 금액
- 정산 상태
- 실패·확인 필요 거래

### 13.5 미결정

- 수수료 부담 주체 (D8)
- 수수료율·최소·최대
- 정산 방식·자동화 (D12)
- 환불 시 수수료 반환 (B7)
- 연체 처리
- ~~음수 업체 잔액 허용 범위~~ → **확정(현행):** `credit_limit` (§12.4). **최종 유동성 모델**은 D20
- MS 발행·원금 담보 (D19) — 수수료와 별도

---

## 14. 예외 처리

| 상황 | 시스템 처리 | 사용자 안내 |
|---|---|---|
| Intent 만료 | 승인 차단 | 요청 시간이 만료됨 |
| 로그인 실패 | 재인증 | 다시 로그인 필요 |
| 연결 거절 | 연결 종료 | 연결이 취소됨 |
| 잔액 부족 | 차감 중단 | 충전 가능한 MS 부족 |
| PIN 오류 | 재시도 제한 | PIN 확인 필요 |
| 업체 지급 실패 | 잠금 해제 | 충전이 완료되지 않음 |
| 업체 API 타임아웃 | 결과 조회·대사 | 충전 결과 확인 중 |
| Webhook 미전달 | 재전송 | BRIT 완료 상태 유지 |
| 중복 Intent | 기존 결과 반환 또는 충돌 거절 | 중복 충전 방지 |
| 이미 완료된 거래 취소 | 환불 업무로 분리 | 취소 절차 안내 |
| 업체 Client 중지 | 신규 요청 거부 | 일시적으로 이용 불가 |

모든 예외에서 현재 거래의 상태, 자산 잠금 여부, 복구 책임자를 식별할 수 있어야 한다.

---

## 15. 운영자와 업체 관리자 권한

| 기능 | BRIT 운영자 | 업체 관리자 |
|---|---|---|
| 업체 등록·중지 | 가능 | 불가 |
| Client 발급 | 가능 | Sandbox만 가능(OWNER) · Production은 요청 |
| Client 비밀키 재발급 | 가능 | Sandbox만 가능(OWNER) |
| Client Secret 폐기 | 가능 | 정책에 따른 요청 |
| 업체 담당자 관리 | 가능 | 소속 업체 범위 |
| 수수료 정책 변경 | 가능 | 불가 |
| 전환 거래 조회 | 전체 | 소속 업체 |
| 정산 조회 | 전체 | 소속 업체 |
| 강제 보정 | 별도 권한·승인 | 불가 |
| 감사 로그 | 권한 범위 | 제한된 업무 이력 |

업체 담당자는 다른 업체의 거래 및 정산 정보를 조회할 수 없다.

관리자 강제 보정에는 변경 사유, 변경 전후 값, 관련 거래번호, 처리자를 기록한다.

---

## 16. ERD 구성 방향

### 16.1 기존 ERD v4 재사용

| Merchant 개념 | 기존 ERD v4 |
|---|---|
| Merchant | `partners` |
| Merchant Manager | `partner_members` |
| Merchant Client | `partner_clients` |
| Client Secret | `partner_client_secrets` |
| Client Scope | `partner_client_scopes` |
| Allowed Origin | `partner_client_origins` |
| Account Link Session | `partner_link_sessions` |
| User Merchant Link | `user_partner_links` |
| Merchant Asset | `partner_assets` |
| Merchant Exchange | `partner_exchanges` |
| Exchange Events | `partner_exchange_events` |
| External Attempts | `partner_exchange_attempts` |
| Commission Policy | `partner_fee_policies` |
| Commission Accrual | `partner_fee_accruals` |
| Settlement | `partner_settlements` |
| Settlement Items | `partner_settlement_items` |
| Settlement Payments | `partner_settlement_payments` |
| 업체 전환 순잔액 | `partner_coin_wallets` — CHARGE/REDEEM 순포지션. **P2P 판매 MS 아님** |
| 업체 전환 ledger | `partner_coin_ledger_entries` |
| (향후) 법인 P2P MS | 미정 · D21–D22. 순잔액과 **이중 집계 금지** |

### 16.2 B4 데이터 모델 (확정 · D3·D18)

| 개념 | 테이블/역할 | B4 |
|---|---|---|
| Intent | `partner_payment_intents` (문서명 MerchantPaymentIntent) | 승인·만료. 자산 SoT 아님 |
| Exchange | `partner_exchanges` | **자산 처리의 유일한 루트** |
| Lot 잠금 | `partner_exchange_coin_lots` | MS 잠금·소비 |
| 외부 시도 | `partner_exchange_attempts` | credit/status 호출 |
| 이벤트 | `partner_exchange_events` | 상태 이력 |
| Webhook 이력 | `MerchantWebhookDelivery` (신규 가능) | 통지 전달 상태 |
| 대사 | `MerchantReconciliation` (신규 가능) | 불명 거래 복구 |

**확정:** 단순 CHARGE/REDEEM에 **`MerchantPayment` 독립 거래 루트를 신설하지 않는다.** Intent + `partner_exchanges` 재사용. 상품 결제·부분 취소·가맹 매출이 별도 도메인이 되기 전까지 이 결정을 유지한다.

---

## 17. API 구성 방향

> **확정:** 관리자·DB·코드 네임스페이스는 `partner`로 통일한다.  
> 구현 SoT: `brit-api/docs/p0/p0-partner-admin-onboarding.md`

### BRIT 운영자 (구현됨)

```text
GET|POST   /v1/admin/partners
GET|PATCH  /v1/admin/partners/:partnerId
POST       /v1/admin/partners/:partnerId/suspend|resume|terminate
GET|POST   /v1/admin/partners/:partnerId/members
POST       /v1/admin/partners/:partnerId/members/reassign
PATCH|POST /v1/admin/partners/:partnerId/members/:memberId(|/remove)
GET|POST   /v1/admin/partners/:partnerId/clients
GET|PATCH  /v1/admin/partners/:partnerId/clients/:partnerClientId
POST       /v1/admin/partners/:partnerId/clients/:partnerClientId/rotate-secret|revoke
GET|POST   /v1/admin/partners/:partnerId/fee-policies
POST       /v1/admin/partners/:partnerId/fee-policies/:policyId/deactivate
```

### 업체 포털 (담당자 JWT · 구현됨)

```text
GET    /v1/partner/me
GET    /v1/partner/dashboard   # setup: assetReady·feePolicyReady·잔액·creditLimit·remainingCredit (MC-P2)
GET    /v1/partner/fee-policies
GET    /v1/partner/fee-accruals
GET    /v1/partner/exchanges
```

Admin 동일 요약: `GET /v1/admin/partners/:id/dashboard` (같은 `setup` 필드).

앱: `brit-partner` (일반 `/auth/login` + `partner_members` ACTIVE).

### 업체 서버 — CHARGE/REDEEM (Sandbox 동기 · 구현됨)

인증: `X-Partner-Client-Id` + `X-Partner-Api-Secret` (SERVER Client, scope 필요)

```text
POST   /v1/partner/exchanges/charge   # EXCHANGE_CHARGE
POST   /v1/partner/exchanges/redeem   # EXCHANGE_REDEEM
```

Admin 준비: `POST /v1/admin/partners/:id/assets`, `POST .../user-links`  
Admin 연결 해제: `POST /v1/admin/partners/:id/user-links/:linkId/unlink` (POL-LINK-001)  
Admin 업체 잔액·한도: `GET /v1/admin/partners/:id/wallet`, `PATCH .../wallet/credit-limit` (§12.4)  
전제: ACTIVE 링크·ACTIVE 사용자(MC-P1)·자산·수수료 정책.  
멱등: `idempotencyKey` (또는 `Idempotency-Key` 헤더) — 유형·금액·`userId`/`linkId` 불일치 시 conflict.

Intent + Embed PIN (B3 · CHARGE):

```text
POST   /v1/partner/payments/intents          # EXCHANGE_CHARGE · payUrl 발급
GET    /v1/partner/payments/intents/:id
GET    /v1/embed/intents/:id                 # JWT · 금액·잔액·승인 가능 여부
POST   /v1/embed/intents/:id/authorize       # { pin } → beginChargeLock · PAYMENT_PROCESSING (B4-1)
POST   /v1/embed/intents/:id/cancel
GET    /v1/embed/intents/:id/status
# 팝업: BRIT_EMBED_BASE_URL + /embed-pay.html#intent={id}
```

업체 회원 연결 상태 조회 (샵 UI SoT · `USER_LINK`):

```text
GET    /v1/partner/user-links/:partnerUserKey
# → { status: ACTIVE|NONE, linkId, partnerUserKey, linkedAt }
# 로컬 캐시만 믿지 말고 표시·충전 전에 재확인 (샘플 샵 syncBritLink)
```

### 사용자 계정 연결 (user_partner_links · §5.2)

업체 서버 (`X-Partner-Client-Id` + `X-Partner-Api-Secret`, scope `USER_LINK`):

```text
POST   /v1/partner/link-sessions            # { partnerUserKey, partnerUserLabel?, returnOrigin }
                                            # → { sessionId, sessionToken, linkUrl, expiresAt }
                                            # (업체 create 응답에 pairingCode 없음 · P9-7)
POST   /v1/partner/link-sessions/exchange   # { code } → { linkId, partnerUserKey, status, linkedAt }
```

BRIT 연결 팝업 (JWT · sessionToken · MC-P9):

```text
POST   /v1/embed/link-sessions/:token/claim     # claimedUserId 고정 · 표시용 코드
GET    /v1/embed/link-sessions/:token           # linkState · claim 후 pairingCode · 대기 메타
GET    /v1/embed/link-sessions/:token/wait      # CONSENTED면 authorization code (폴링/소켓)
# 팝업에 최종 승인 CTA 없음. 레거시 POST .../consent(pairing)는 P9-7에서 제거
```

BRIT 클라이언트 승인 (사용자 JWT · MC-P9):

```text
POST   /v1/me/partner-link-approvals/preview   # { pairingCode } → 세션 요약 (claim 스코프만)
POST   /v1/me/partner-link-approvals/approve   # { pairingCode } | { sessionId }
POST   /v1/me/partner-link-approvals/reject
# 소켓(P9-4): link_session.pending|approved|rejected|expired
```

팝업 주소는 brit-api `BRIT_EMBED_BASE_URL`(기본 `http://localhost:5173`) + `/embed.html`.

후속:

```text
GET    /v1/me/partner-links
POST   /v1/me/partner-links/:id/revoke
```

### 정산 (후속)

```text
GET    /v1/partner/settlements
GET    /v1/partner/settlements/:id
GET    /v1/partner/payments
```

---

## 18. 단계별 구현 계획

> Sandbox **서버 동기** CHARGE/REDEEM·Admin Client·포털 조회는 §17 기준으로 **이미 있음**.  
> 아래 표의 남은 단계는 Embed·Intent·계정 연결·비동기 복구·정산 제품화다.

| 단계 | 구현 범위 | 상태 | 완료 기준 |
|---|---|---|---|
| B0 | Merchant 도메인·원장·정책 확정 | 완료 | 상태 및 책임 경계 합의 |
| B1 | 업체 등록·Client·수수료 Admin | 완료 | Sandbox Client 발급·인증·정책 등록 |
| B1s | 동기 CHARGE/REDEEM + 포털 조회 | 완료 | `POST /partner/exchanges/*` + brit-partner 목록 |
| B1d | 샘플 샵 1단계 (`brit-sample-shop`) | 완료 | 연결 팝업 + (레거시) 동기 CHARGE 경로 |
| B2 | 계정 연결·Embed 인증 | 진행 (`/me/partner-links` 목록·해제 + 팝업 연결·Admin 해제) | A/B업체 연결·해제 성공 |
| B3 | Intent + Embed CHARGE UX | **완료** | Intent + `/embed-pay.html` PIN → 동기 CHARGE · 샘플 `openBritPay` · §8.2 B3 SoT |
| B3s | 샘플 샵 2단계 (SDK·Embed) | **완료** | 샘플 `@brit/sdk` · `openBritLink`/`openBritPay` |
| B3d | 파트너 최종 DX 문서화 | **완료(문서)** | §6.5 · D25 — `openCharge`/`openRedeem` · Operations · Kit |
| B4 | 모델 A · 잠금·credit·복구·Webhook·운영 대사 | **B4-1…6 완료(코드)** · Production 게이트 §8.9 | §8.2–8.6 · §8.9 · D18 · B4-1…6 · Operations §6.5.4 |
| B5 | Embed/비동기 REDEEM UX | **완료(코드 · B5-0…5)** · Production 게이트 §8.9 | Hosted UI + `openBritRedeem` + 샘플 환전 |
| B6 | 수수료·정산 | 부분(정책·accrual) | 업체별 정산서·정산 API |
| B7 | 환불·자동화 | 미착수 | 반대 거래·대사·운영 자동화 |

#### MVP 직후 보완 블록 (백로그 MC-P*)

| ID | 범위 | 상태 | 완료 기준 |
|---|---|---|---|
| MC-P0 | 문서·우선순위 | 완료 | backlog + 본 절 ID 일치 |
| MC-P1 | 전환 ACTIVE 재검사 + 멱등 user/key 일치 | 완료 | `PARTNER_EXCHANGE_USER_NOT_ACTIVE` · 멱등 conflict |
| MC-P2 | dashboard `setup`(자산·수수료·잔액·한도) | 완료 | Admin·포털에서 준비 미완을 미리 봄 |
| MC-P3 | D13 판매가능 비대칭 (§12.5) | **보류** | 정책 상의 후 |
| MC-P4 | 최소 SDK 계약 문서화 (§5.0) | 완료 | 세션 바인딩·최소 API 표면 확정 |
| MC-P5 | `@brit/sdk` 패키지 + 연동 가이드 | **완료** | `brit-sdk/` · ESM+IIFE · 샘플 `file:` · README npm/script (§5.0·§6) |
| MC-P6 | 샘플 「업체 로그인」UX 다듬기 | 선택 | 데모 키 자유입력 → 회원 선택/안내. 연결 모델 변경 없음 |
| MC-P7 | 연결 OTP 페어링(레거시) | **폐기 (P9-7)** | 샵 표시 → Embed 입력. SoT는 MC-P9 |
| MC-P8 | 연결 보안 완화(선택) | 미착수 | 샵 재인증 등. MC-P9 알림·목록과 조율 |
| MC-P9 | BRIT 클라이언트 승인 (§5.2.1) | **완료** (P9-1…7) | P9-8 웹 푸시만 선택 |

**다음 권장 순서 (업체 트랙)**

1. ~~MC-P1·P2·P4·P5·P9~~ / ~~B3·B3s·B3d(문서)~~ / ~~B4-1…6~~ 완료
2. ~~공통 예외·Embed `pendingReview`·연결 해제 가드~~ 완료 (§5.4·§8.4·§8.7)
3. ~~**B5-0** 정책·문서~~ 완료 (v1.6 · §8.8 · §12.6–12.7 · 지갑 공통 규칙)
4. ~~**B5-1…5**~~ Embed/비동기 REDEEM + SDK·샘플 완료(코드) (§12.6–12.7 · §8.7 · §6.5)
5. ~~**TQ-0**~~ · ~~**TQ-1**~~ · ~~**TQ-2**~~ · ~~**TQ-3**~~ · ~~**TQ-4**~~ · ~~**TQ-5**~~ 완료 (§18.2) — Production 플래그 ON은 §8.9 운영 체크리스트 후
6. Production 게이트 플래그 개방(§8.9 체크리스트)·MC-P3(D13)·MC-P8·P9-8은 운영 준비 후

연동 검증용 샘플은 `brit-sample-shop/` (§18.1). SDK: `brit-sdk/README.md` · 최종 DX: §6.5. 품질 SoT: §18.2.

##### B4 구현 슬라이스 (코드 완료)

| ID | 범위 | 완료 기준 |
|---|---|---|
| **B4-1** | Intent↔Exchange 연결 · MS 잠금/해제 | **완료(코드):** Intent `authorize` → `beginChargeLock` · `PAYMENT_PROCESSING` · Exchange `ASSET_LOCKED`. 동기 `POST /exchanges/charge`는 B3 PoC 유지 |
| **B4-2** | 업체 Operations(`CREDIT`/`status`) · 멱등 `exchangeId` | **완료(코드·Sandbox):** Attempt 선커밋 → HMAC CREDIT · `externalResultStatus` 투영 · MS 차감 없음. `LEGACY_CONFIRM`/`BRIT_OPERATIONS` 이중 적립 차단. 동기 호출은 SANDBOX만. 수동 `sync-partner-result`. 샘플 `/brit/operations` |
| **B4-3** | 지급 성공 시에만 원장·수수료 확정 | **완료(코드):** `SUCCEEDED`→locked 소비·업체 coin·fee·Intent COMPLETED·`partner_exchange_events`. `FAILED`→unlock·FAILED_CONFIRMED. UNKNOWN 차감 0. Webhook 전송은 B4-5 |
| **B4-4** | Outbox · Worker · 타임아웃 · 자동 대사 | **완료(코드):** `partner_exchange_jobs` Outbox · 잠금과 CREDIT job 동일 TX · Worker Lease(`FOR UPDATE SKIP LOCKED`) · 불명 시 STATUS 우선 · `settleIfTerminal` 재사용 · authorize 동기 CREDIT 제거 · 장기 불명 `RECONCILIATION_REQUIRED`+`MANUAL_REVIEW`. Webhook은 B4-5 |
| **B4-5** | Webhook · HMAC · delivery 이력 | **완료(코드):** `WEBHOOK_SECRET` 암호 저장·회전 · settle TX에 `partner_webhook_deliveries` enqueue · Event Scanner 백필 · Delivery Worker(Lease·HMAC·백오프) · 전송 실패≠원장 롤백. 샘플 `/brit/webhooks`. **기존 Client는 webhook secret 재발급 필요**(§10.3) |
| **B4-6** | 운영자 수동 대사 | **완료(코드):** `PartnerReconciliationService` · Admin 큐/상세/metrics · sync/settle partner 검증·audit · ops notes · Webhook retry · brit-admin `/partners/reconciliations`. **증거 없는 강제 확정·MS 임의 보정 없음** (§8.4) |

자산 이동이 가능한 최소 단위는 **B4-1…4**. Webhook(B4-5)·운영 대사(B4-6)는 B4 제품 완료에 포함. Production 게이트는 §8.9.

##### B5 구현 슬라이스 (Embed/비동기 REDEEM)

> **전제:** §8.7 RedeemAdapter · §8.8 CHARGE 대칭 · §12.6–12.7 · §8.4 UNKNOWN.  
> 동기 `POST /exchanges/redeem` Sandbox는 PoC 유지(단 **debitAvailable은 locked 반영** — §12.7). **MC-P3** 독립.  
> **유동성:** §12.4 신용 한도형 + 여력 예약. D19/D20 비범위.  
> **금지:** ChargeAdapter 단순 미러만으로 B5 구현 (§12.7.4 세 가지).

| ID | 범위 | 완료 기준 |
|---|---|---|
| **B5-0** | 정책·문서 고정 | **문서(v1.6):** §8.7·§8.8·§12.2–12.7 — 여력 예약 · `locked_balance`≠MS 잠금 · 공통 `redeemable` 공식 · 예약 생명주기·원장 · 외부 DEBIT 후 단순 FAILED 금지 · 수수료 create 스냅샷 · Job 게이트 |
| **B5-1** | 지갑 API + Redeem Intent hold | **완료(코드):** `reserve`/`releaseReserve`/`consumeReserve` · `debitAvailable`·`remainingCredit` locked 반영 · Intent `exchangeType` · REDEEM amount 필수 · Scope 서비스 검증 · `beginRedeemHold`+DEBIT job · Worker `DEBIT_NOT_ENABLED` · **MS 미지급 · 실 DEBIT 미실행** |
| **B5-2** | Worker `DEBIT` / `STATUS` | **완료(코드):** `startPartnerDebit` · Worker DEBIT/STATUS 분기 · CREDIT 혼선 금지 · settle REDEEM no-op(당시) · 샘플 Operations DEBIT |
| **B5-3** | Settle / release | **완료(코드):** `settleIfTerminal` REDEEM 분기 · `commitRedeem`(`consumeReserve`+`PARTNER_REDEEM` credit+fee 스냅샷+COMPLETED) · `abortRedeem`(`releaseReserve`) · Exchange별 `REDEEM_RESERVE` ledger 소유·DEBIT 증거 검증 · 불변식 위반→`RECONCILIATION_REQUIRED`(FAILED 금지) · UNKNOWN/내부 TX 실패→예약 유지 |
| **B5-4** | Embed Hosted UI | **완료(코드):** 동일 `embed-pay` · `exchangeType` 분기 · REDEEM 금액 UI 없음·lock 스킵·Confirm/PIN/processing 카피 · `canAuthorize` nonSellable 미적용 · Production 게이트(§8.9) · authorize 네트워크 오류 시 status 재조회 |
| **B5-5** | SDK · 샘플 | **완료(코드):** `openBritRedeem`/`openRedeem`(+`openCharge` alias) · sample-shop `/api/redeem/intents`+환전 UI · Operations DEBIT·Webhook 재사용 · `COMPLETED`=settle 후만 · Production은 §8.9 |

### 18.1 샘플 샵 (`brit-sample-shop`)

제휴 업체가 BRIT 충전을 붙이는 모습을 로컬에서 검증하기 위한 **가짜 게임 샵**이다. UI는 카지노형 다크 테마 데모(BETMAN 스타일)이며, **BRIT 본체·운영 업체가 아니다** (§5.0).

샘플이 보여 주는 것:

1. **업체 회원 로그인** — 입력하는 키는 업체 `partnerUserKey` 흉내다. BRIT `login_id`가 아니다.
2. **BRIT 연결** — 팝업 + (MC-P9) BRIT 클라이언트 승인. 샵은 `code`만 받아 exchange한다.
3. **CHARGE (B3 PoC)** — Intent → `openBritPay` → Embed PIN → 동기 CHARGE → `confirm` 후행 적립. **B4 모델 A**에서는 BRIT credit 호출로 교체 예정 (§8.2).
4. (레거시) 동기 `POST /exchanges/charge` 경로는 Sandbox 검증용으로 남아 있을 수 있다. 제품 경로는 B3.

후속 UX 다듬기: 데모 키 자유 입력 대신 “회원 선택/간단 가입”처럼 **업체 로그인**임이 드러나게 할 수 있다. 연결 모드 자체는 바꾸지 않는다.

#### 구성

```text
brit-sample-shop/
  web/      # 업체 프론트 (Vite). Secret 없음
  server/   # 업체 서버. Client Secret 보관 · BRIT API 호출 · 포인트 원장
```

| 주체 | 역할 |
|---|---|
| 샘플 웹 | 업체 회원 로그인(데모 키)·「BRIT 계정 연결하기」(`@brit/sdk` 팝업)·포인트·충전 |
| 샘플 서버 | Secret으로 연결 세션·code 교환·CHARGE. `partnerUserKey`가 세션 회원과 같은지 검증 |
| BRIT Admin | 자산·수수료 준비 (`user-links`는 운영 예외용) |
| brit-partner | 전환 내역·수수료 조회 |

#### 제품 경로 (B3 · 현재) — 연결 + Intent PIN CHARGE

```text
업체 로그인 → 「BRIT 계정 연결하기」 → link-sessions → Embed/클라이언트 승인 → exchange
충전: POST /api/charge/intents (amount 없음) → openBritPay(payUrl)
    → /embed-pay.html 잔액·금액 lock → PIN
    → postMessage(BRIT_PAY_RESULT …)
    → POST /api/charge/intents/:id/confirm → 샵 포인트 적립(확정 amount)
```

전제: Sandbox SERVER Client(`USER_LINK`·`EXCHANGE_CHARGE`) + Origin + 자산·CHARGE 수수료 + 사용자 nonSellable MS.

레거시 `POST /api/charge` → 동기 `/exchanges/charge`(PIN 없음)는 검증용. 운영 공개 경로로 쓰지 않는다.

`@brit/sdk`는 MC-P5 완료 (`brit-sdk/`). 샘플·설치: `brit-sdk/README.md`, `brit-sample-shop/README.md`.

### 18.2 테스트·코드 품질 현황 및 TQ 백로그 (v1.8)

> **점검일:** 2026-11-25 · B4/B5 · §8.9 · **TQ-1 Int 완료**.  
> **원칙:** 테스트 통과 ≠ 자산 안전. Wallet·Lot·Ledger·Exchange·Settlement·Operations는 Unit mock만으로 정합성을 단정하지 않는다.  
> **실행:** `brit-api` — `npm test` (Unit) · `npm run test:int` (격리 Postgres · `docker-compose.test.yml`) · `npm run test:e2e` (현재 Auth만) · Sandbox E2E(CHARGE·REDEEM)는 `test:int`의 T5.

#### 18.2.1 현행 분석

| 계층 | 현황 | 한계 |
|---|---|---|
| **Unit** | partners 모듈 Jest spec 다수 (Intent·Exchange·Coin·Settle·Worker·게이트 util·HMAC) | Coin/MS/Ops를 mock → settle/Ops 실호출은 미증명 |
| **Integration** | **TQ-1·TQ-2 완료** — T1-a/b/c/d/f/g · T2-a/b settle 복구 | CHARGE hold(T1-e)·합계(T1-h) 미포함 |
| **Contract** | HMAC/URL util만 | `partner-operations.service` / client **전용 spec 없음** |
| **E2E** | `test/app.e2e-spec.ts` Auth·가입 리뷰 · **TQ-5** T5 Sandbox E2E(업체 API→Embed→Worker→업체 HTTP·HMAC→settle→Webhook) | 실브라우저 팝업·샘플 샵 UI는 수동 |
| **문서** | §12.6.7·§8.8.5·§19 · TQ 매핑 | §12.6.7 #4–8 Int 열 갱신(v1.8.1) |

**구현 사실 vs 업무 규칙 (충돌·갭)**

| 항목 | 구현 | 업무 규칙 | 판정 |
|---|---|---|---|
| Production 신규 CHARGE/REDEEM | Gate1/2 조기 차단 · Gate3는 출시 재검사 없음 · 긴급중단 별도 (§8.9) | hold 전 차단 · in-flight 실행 보호 | **TQ-3 Done** — ON/OFF · Ops · HMAC Unit |
| REDEEM DEBIT 성공 후 내부 오류 | settle 설계상 FAILED 금지 | §12.6.8 | **TQ-2 Done** — T2-a Int · Unit |
| 동시 여력 예약 | `pessimistic_write` + **Int T1-a** | 한도 내만 예약 | **Int로 증명** · Unit “동시”는 여전히 순차(네이밍 TQ-6) |
| Hold 실패 후 Intent | `USER_AUTHORIZED`→`FAILED` (재 PIN 불가) | 사용자 재시도 UX는 CREATED 복귀 기대 가능 | **계약은 FAILED** · 신규 Intent 필요 = **잔여 제품 위험** |

#### 18.2.2 심각도 요약

| 심각도 | 내용 | 영향 |
|---|---|---|
| **P0** | ~~settle 복구 불변식 자동 검증 부재~~ | ~~TQ-2 Done~~ |
| **P0** | Operations 본체/Contract 테스트 부재 | CREDIT/DEBIT 멱등·UNKNOWN·게이트 방어선 회귀 취약 |
| **P1** | 플래그 ON·복구 시나리오 Unit/Int 부족 | 게이트 회귀 |
| **P1** | §12.6.7 E2E·CHARGE Int(T1-e/h) 미완 | 문서 “필수”와 검증 수준 일부 불일치 |
| **P2** | 파트너 E2E·샘플 자동화 부재 | 수동 Sandbox에 의존 |
| **P2** | Hold 실패 → Intent `FAILED` 고착 | 동일 Intent 재시도 불가 · 신규 Intent 필요 |
| **P2** | “동시” Unit 네이밍 | 동시성 검증으로 오해 위험 |

#### 18.2.3 TQ 백로그 (우선순위)

| ID | 우선 | 범위 | 완료 기준 | 의존 |
|---|---|---|---|---|
| **TQ-0** | P0 | 게이트·문서 정합 | **완료:** util + Intent/Ops · Gate3 정책 · §8.9 | — |
| **TQ-1** | P0 | Postgres Integration 하네스 + 지갑/hold | **완료:** `docker-compose.test.yml` · `npm run test:int` · T1-a/b/c/d/f/g · migrate-only · Intent hold 실패→`FAILED` | TQ-0 |
| **TQ-2** | P0 | Settle 복구 불변식 | **완료:** T2-a REDEEM · T2-b CHARGE Int · Unit · coin_ledger INSERT Trigger | TQ-1 |
| **TQ-3** | P1 | Operations + Production 게이트 | **완료:** Intent ON · Ops Attempt/skip/Gate3 · STATUS · HMAC util/client Contract | TQ-0 |
| **TQ-4** | P1 | Worker·Lease·멱등 | **완료:** T4-a…f Int (다중 워커 SKIP LOCKED · Lease 재획득 후 STATUS만 · stale fence 거부 · 동시 mutation 1회 · STATUS_SYNC 미호출 REDEEM→DEBIT · job/거래 종류 불일치 차단) · Worker가 CREDIT/DEBIT을 거래 종류로 결정 · secret_type 제약 마이그레이션 | TQ-1 |
| **TQ-5** | P2 | Sandbox E2E (CHARGE·REDEEM) | **완료:** T5-a…g Int (업체 API·Embed 실제 HTTP · 실 Worker·Operations client·Webhook worker · 계약대로 서명을 직접 검증하는 업체 서버 대역 · CHARGE/REDEEM 정상 · 업체 500/연결 끊김 → STATUS 복구 · FAILED 해제 · Webhook 재시도 · 업체/사용자 격리) | TQ-1…3 |
| **TQ-6** | P2 | 문서·네이밍 정리 | §12.6.7 체크 갱신 · “동시” Unit 테스트명 정정 · §8.8.5/§19와 TQ 매핑 | TQ-1…5 진행에 맞춰 |

**권장 실행 순서:** ~~`TQ-0`~~ → ~~`TQ-1`~~ → ~~`TQ-2`~~ → ~~`TQ-3`~~ → ~~`TQ-4`~~ → ~~`TQ-5`~~ (TQ-6은 병행).

**Production 플래그 ON 전 최소 조건:** ~~TQ-0~~ · ~~TQ-1~~ · ~~TQ-2~~ · ~~TQ-3~~ + §8.9 운영 체크리스트.

#### 18.2.6 TQ-1 실행 보고 (2026-11-25)

| | |
|---|---|
| **A 현행** | 격리 Postgres 17 · migration only · Suite 순차 |
| **B 문제** | Unit만으로는 Row Lock·TX 롤백·UNIQUE·Intent 복구 미증명 |
| **C 변경** | `docker-compose.test.yml` · `test/integration/` · `test:int` · ledger CHECK migration `175364…RedeemReserve` |
| **D 결과** | `docker compose -f docker-compose.test.yml up -d` → `npm run test:int` → **8 passed** · 관련 Unit 55 passed |
| **E 잔여** | T1-e CHARGE hold Int · T1-h 합계 · Hold 실패 시 Intent를 CREATED로 되돌리는 UX(이번 범위 밖) · ~~TQ-2 settle~~ |
| **F 배포** | TQ-1 Done · Production ON은 TQ-2·3 후 |

#### 18.2.7 TQ-2 실행 보고 (2026-12-06)

| | |
|---|---|
| **A 현행** | settle TX 롤백·Ops warn·Worker 재시도 코드 존재 · 자동 검증 공백 |
| **B 문제** | 외부 SUCCEEDED 후 내부 throw 시 FAILED/unlock 회귀를 Int로 못 증명 |
| **C 변경** | Int 모듈에 Settlement+실 CoinService · `coin_ledger` INSERT Trigger · T2-a/b · Unit 보강 |
| **D 결과** | `npm run test:int` → **10 passed** (T2-a/b 포함) · settlement Unit 통과 |
| **E 잔여** | ~~TQ-3~~ · T1-e/h · E2E(TQ-5) |
| **F 배포** | TQ-2 Done · Production ON은 TQ-3 + §8.9 후 |

#### 18.2.8 TQ-3 실행 보고 (2026-12-06)

| | |
|---|---|
| **A 현행** | Gate util·Intent OFF·Worker STATUS Unit 있음 · Ops/HMAC Contract 공백 |
| **B 문제** | 플래그 ON·Attempt 선기록·Ops skip 회귀를 자동으로 못 증명 |
| **C 변경** | Intent ON Unit · `partner-operations.service.spec` · HMAC util/client Contract |
| **D 결과** | Intent/Ops/HMAC 관련 Unit **41 passed** |
| **E 잔여** | ~~TQ-4 Lease~~ · TQ-5 E2E · §8.9 운영 체크리스트(실제 플래그 ON) |
| **F 배포** | TQ-3 Done · Production ON은 §8.9 체크리스트 후 |

#### 18.2.9 TQ-4 실행 보고 (2026-12-10)

| | |
|---|---|
| **A 현행** | Worker Lease(`FOR UPDATE SKIP LOCKED` · fence) · Attempt 선기록 · Exchange 행 잠금 실행권 코드 존재 · Worker Unit만 있음 |
| **B 문제** | ① 첫 실행이 예외 등으로 `STATUS_SYNC`가 되면, 한 번도 보내지 않은 거래도 STATUS부터 불러 Exchange가 `PARTNER_PROCESSING`·`UNKNOWN`으로 넘어가고 CREDIT/DEBIT을 영영 보내지 못함 → 20회 뒤 가짜 대사 대기 ② CREDIT/DEBIT을 job 라벨로 골라 긴급중단 PAUSED 라벨이 거래 종류와 어긋날 수 있음 ③ **마이그레이션 DB의 `ck_partner_client_secrets_type`에 `OPERATIONS_SIGNING_SECRET`이 없어 Operations 서명 키 저장 불가**(로컬은 synchronize라 미발견) |
| **C 변경** | Worker: 변경 호출을 거래 종류로 결정(`mutationJobTypeFor`: CHARGE=CREDIT, REDEEM=DEBIT) · CREDIT/DEBIT Attempt가 0건이고 `ASSET_LOCKED`+`NOT_REQUESTED`면 job 종류와 무관하게 변경 호출 먼저 · job 라벨과 거래 종류가 어긋나면 호출 없이 job `FAILED`(`JOB_TYPE_MISMATCH`)+Exchange `RECONCILIATION_REQUIRED`+관리자 알림 · 마이그레이션 `1753690000000-AllowOperationsSigningSecretType` · Int 하네스 `setup/worker-int.ts`(실 Worker·Jobs·Operations + 업체 HTTP 대역) · T4-a…f |
| **D 결과** | `npm run test:int` → **29 passed** (T4 6건 포함) · Worker Unit 12 · 전체 Unit 495. 수정 전 Worker로 T4를 돌리면 T4-e·T4-f 실패 확인 |
| **E 잔여** | ~~TQ-5 E2E~~ · 이미 STATUS가 먼저 나가 `PARTNER_PROCESSING`·`UNKNOWN`이 된 기존 건은 자동 복구하지 않음(대사 화면에서 처리) · 장시간 처리 중 Lease 연장(heartbeat)은 없음 — Lease 30s > Operations 타임아웃 8s 전제 |
| **F 배포** | TQ-4 Done · 마이그레이션 실행 필요(`migration:run`) · Production ON은 §8.9 체크리스트 후 |

#### 18.2.10 TQ-5 실행 보고 (2026-12-10)

| | |
|---|---|
| **A 현행** | 단계별 Int(T1 hold · T2 settle · T3 Webhook 이관 · T4 Worker)는 있으나, 업체 API→Embed→Worker→업체 HTTP→settle→Webhook을 한 번에 잇는 검증 없음. T4까지 업체 HTTP는 `FakeOperationsClient`(호출 대역)라 실제 HMAC 왕복은 미증명 |
| **B 문제** | Brit 서명(Operations canonical · Webhook `${ts}.${body}`)이 업체 계약과 어긋나도, 결과 모름(UNKNOWN) 뒤 STATUS 복구가 중복 지급을 내도 자동으로 못 잡음 |
| **C 변경** | 테스트 전용(제품 코드 변경 없음). `test/integration/setup/fake-partner-server.ts` — 127.0.0.1 임의 포트 실제 HTTP 업체 서버. Brit 코드를 import하지 않고 계약대로 서명을 직접 검증(틀리면 401) · exchangeId 멱등 원장 · 응답 모드(SUCCEEDED · FAILED · 반영 후 500 · 반영 후 연결 끊김) · Webhook 실패 N회. `setup/sandbox-e2e.ts` — 업체 API·Embed 컨트롤러를 실제 HTTP로 띄움(실 `PartnerClientAuthGuard`·ValidationPipe·예외 필터 · 실 Worker 2종 · 실 `PartnerOperationsClient`). 바꾼 것은 로그인(JWT→헤더)·PIN 저장소·알림뿐. `specs/t5-sandbox-e2e.int-spec.ts` T5-a…g |
| **D 결과** | `npm run test:int` → **36 passed** (T5 7건 포함) · Unit 495. Brit의 Operations·Webhook 서명 계산을 일부러 어긋나게 바꾸면 T5 6건 실패 확인(원복) |
| **E 잔여** | 실브라우저 Embed 팝업·`brit-sample-shop` 화면은 수동 QA(§19) · Operations 8초 타임아웃 자체는 시간이 길어 연결 끊김으로 대체 · 업체 API 인증 실패는 현재 **403** `PARTNER_CLIENT_AUTH_INVALID`(401 아님 — 계약 유지) · Production HTTPS·공인 호스트는 업체별 운영 확인 |
| **F 배포** | TQ-5 Done · 배포 영향 없음(테스트만) · Production ON은 §8.9 체크리스트 후 |

| ID | 시나리오 |
|---|---|
| T5-a | CHARGE 정상: Intent → 금액 확정 → PIN → CREDIT(서명 검증) → MS 차감 → 업체 충전 원장 → 완료 Webhook(서명 검증) → 업체 조회 COMPLETED · 워커 재실행해도 호출·Webhook 증가 없음 |
| T5-b | REDEEM 정상: Intent(금액) → PIN → 업체 여력 예약 → DEBIT → 사용자 MS 지급 · 예약 소진 → Webhook |
| T5-c | 업체가 반영 후 500 → Intent 처리 중·MS 잠금 유지·Webhook 없음 → STATUS로 확정 · CREDIT 1회 · 차감 1회 |
| T5-d | REDEEM 반영 후 연결 끊김 → STATUS로 확정 · 워커 반복 실행에도 지급 1회 |
| T5-e | 업체 FAILED → MS 잠금 해제 · Intent FAILED · 실패 Webhook(failureCode) |
| T5-f | Webhook 503 2회 → 재시도 · 같은 eventId · 수락 1회 · Delivery DELIVERED |
| T5-g | 잘못된 Secret 403 · 다른 업체 Intent 404 · 연결 안 된 사용자/틀린 PIN은 hold 불가·업체 호출 없음 |

#### 18.2.4 Mock 사용 경계 (이 도메인)

| 허용 (경계 Mock) | 금지 (이것으로 완료 단정 불가) |
|---|---|
| 업체 HTTP · 시계 · 난수 · 알림 | DB Commit/Rollback · Row Lock · Unique |
| Config/env | Wallet 실잔액 · Lot 잠금/소비 · Ledger 중복 방지 |
| | Worker Lease 재획득 · 실 Operations HMAC round-trip |

Service 전체를 Mock하고 호출 횟수만 세는 테스트는 **원장 정합성 검증을 대체하지 않는다.**

#### 18.2.5 작업 보고 형식 (품질 패스 시)

품질·테스트 작업이 끝날 때마다 다음을 남긴다: **A 현행 분석 · B 문제 · C 변경 · D 테스트 결과(실행 명령 포함) · E 잔여 위험 · F 배포 판단.**  
미실행·실패는 추측으로 성공 보고하지 않는다.

---

## 19. 출시 전 검증 시나리오

> 수동/운영 시나리오. 자동화 매핑은 §18.2 TQ-5. 자산 시나리오는 Unit만으로 체크 완료 처리하지 않는다.

- A업체 최초 연결
- A업체 재방문
- B업체 추가 연결
- 업체 연결 거절
- 연결 해제 후 재연결
- 정상 MS 충전
- MS 잔액 부족
- PIN 연속 오류
- 동일 Intent 중복 승인
- 업체 포인트 지급 후 응답 타임아웃
- 업체 API 명시적 실패
- MS 차감 확정 중 서버 장애
- 동일 Webhook 중복 수신
- Webhook 미전달 후 재전송
- Client 폐기 후 API 호출
- 업체 A가 업체 B의 Intent 조회
- 포인트 환전 중 업체 잔액 부족
- 수수료 정책 변경 전후 거래
- 정산 불일치 발생
- 완료 후 환불·보정

### 검증 기준

- 동일 거래의 이중 지급 0건
- 동일 MS의 이중 사용 0건
- 완료 거래의 이력 누락 0건
- 타임아웃 거래의 복구 경로 확보
- 업체 간 데이터 접근 차단
- 실패·재시도 이력 추적 가능

---

## 20. 미결정 정책

| 번호 | 정책 | 권장 방향 |
|---|---|---|
| D1 | Merchant와 Partner 용어 | **확정:** DB·Admin API·코드는 `partner`. 제품 카피의 “업체”는 한글 표기 |
| D2 | C2B의 최종 범위 | 업체 포인트 충전·환전 우선 |
| D3 | Intent와 Exchange 관계 | **확정:** Intent 별도, **`partner_exchanges`가 자산 루트**. `MerchantPayment` 신설 없음 (§16.2) |
| D4 | 계정 연결 정책 | **확정:** POL-LINK-001 (§5.1) + 범용 **연결 모드** (§5.0). `partnerUserKey`=업체 회원키. IdP 모드는 후속 |
| D5 | Embed 채널 | **확정:** SDK 기본은 **팝업** + `postMessage(code)`. iframe은 비기본(§5.0, §6.3) |
| D17 | SDK 형태·배포 | **확정(개정):** 프레임워크 중립. 배포는 **npm ESM + script(IIFE)** 기본, CDN ESM은 후속. **Secret 브라우저 금지**는 유지. 공개 `clientId` + `new Brit({ clientId })` 형태는 D25에서 허용 (§5.0·§6·§6.5) |
| D25 | 파트너 SDK 최종 DX | **확정(문서):** `openCharge`/`openRedeem`/`getStatus` + Hosted UI + 세션 토큰 + Operations API 2개 + Webhook. 연결은 최초 실행 시 자동 유도. P2P는 SDK 제외. B3 `openBritLink`/`openBritPay`는 이행기 유지 (§6.5) |
| D26 | CHARGE 금액 Embed 확정 | **확정:** 파트너 Intent create는 `amount` optional(권장 생략). 사용자는 Embed에서 충전 가능 잔액(nonSellable)을 보고 금액 선택 후 `POST …/lock`. 파트너 잔액 API 없음. create에 amount 있으면 즉시 lock(호환) (§6.4 · §7) |
| D14 | BRIT IdP(샵 로그인 대체) | **후속.** 기본 SDK·샘플은 다루지 않음 (§5.0) |
| D15 | 연결 승인 | **확정·구현(MC-P9 P9-1…7):** BRIT 클라이언트 승인(알림함·배너·코드·SSE). 업체 OTP 표시 없음. MC-P7 제거 완료. P9-8 푸시는 선택 |
| D16 | 거래 PIN | **확정:** 연결 이후 CHARGE/REDEEM 건마다 PIN(§5.2.2). CHARGE Embed=B3, 운영 오케스트레이션=B4, REDEEM Embed=B5 |
| D18 | B4 CHARGE 오케스트레이션 | **확정 · 모델 A:** 업체 credit 확인 후 MS 확정 차감. B3=PoC(모델 B). 불명 시 잠금 유지·임의 unlock 금지 (§8.2–8.6) |
| D6 | 포인트 지급 책임 | **확정 (B4):** 업체가 credit API로 원장 처리. BRIT가 요청·조회·확정 오케스트레이션 |
| D7 | Webhook 역할 | **확정:** 확정 결과 **통지** 중심. 지급 실행 아님 (§10). B3 `confirm`과 역할 분리 |
| D8 | 수수료 부담 | 업체 부담 우선 검토 |
| D9 | 환전 기능 | 별도 REDEEM 프로세스 (B5). Exchange 모델은 B4와 대칭 확장 |
| D10 | 완료 거래 취소 | **확정 방향:** 원거래 수정 금지 · 별도 환불·보정 거래(B7) |
| D11 | 업체 전환 순잔액 음수 | **현행 확정:** `credit_limit`(§12.4). 순잔액 ≠ P2P MS. **최종 유동성(A/B)** 은 D20 |
| D13 | 충전·환전 판매 가능 여부 비대칭 | 미결정 — 대안 3가지 (§12.5). **D19와 묶어서** 결정 · MC-P3 |
| D12 | 정산 자동화 | 초기 수동 확인 후 확장 |
| D19 | MS 발행·가치 보전 주체 | 미결정 — REDEEM MS의 사전 확보 vs 신용 발행. 수수료≠원금 (`brit-ecosystem-v1`) |
| D20 | REDEEM 유동성 최종 | 미결정 — 추천 A기본+선별B vs 현행 한도형만 |
| D21 | 법인 P2P 1차 범위 | 미결정 — 법인 직접 vs 관리자 개인 지급 후 개인 P2P. **확정 전 구현 금지** |
| D22 | owner / actor | 미결정 — 법인 소유·담당자 실행 분리 (`trades` 확장) |
| D23 | P2P 분할 정책 | 미결정 — 현행 split 유지 vs 분할 제외 (`trade.md`) |
| D24 | P2P MVP 수수료 0 | 미결정 — 생태계 v1 추천. 채택 시 trade/정산 SoT에 명시 |

정책 미확정 항목은 실제 구현 시 임의로 확정하지 않는다. 생태계 요약: `docs/architecture/brit-ecosystem-v1.md`.

---

## 21. UX 설계에 전달할 사용자 과업

이 문서의 상태·정책이 확정된 후 다음 과업을 기준으로 User Flow를 설계한다.

1. 사용자가 **업체**에 업체 회원으로 로그인한 뒤 BRIT 충전/환전을 시작한다 (`openCharge` / `openRedeem`).
2. BRIT Hosted UI에서 BRIT에 로그인한다. (업체 페이지에 BRIT 비밀번호를 넣지 않음)
3. 최초라면 Hosted UI가 계정 연결을 유도하고, **BRIT 앱·웹 알림/배너 또는 코드 입력**으로 승인하거나 거부한다 (§5.2.1 · §6.5).
4. 충전·환전 금액과 차감액을 확인한다. (수수료는 사용자 화면에 표시하지 않음)
5. **거래 PIN**으로 승인한다 (§5.2.2).
6. 처리 중(`PROCESSING`) 상태를 확인한다.
7. 성공·실패 확정 결과를 확인한다.
8. 업체 화면으로 돌아간다. (업체 포인트 반영은 서버 Operations/Webhook 기준)
9. BRIT에서 연결된 업체를 확인·해제한다.
10. 업체 포인트를 BRIT MS로 환전한다 (`openRedeem`).

관리자 UX는 업체 등록, Client 발급, 거래 조회, 실패 복구, 수수료 정책, 정산 확인 업무를 기반으로 별도 정의한다.