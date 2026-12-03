# 고객센터 (Support) · 가이드 플로우 + 채팅

작성: 2026-12-03 · 개정: 제품 확정 — **문의(티켓) 없음. 사람 도움 = 채팅.** · **MVP 고정(아래 §0).**  
범위: 소비자 앱 고객센터 **정보 구조·운영 원칙** (구현 전 문서).  
관련: [`fe-consumer-gaps.md`](../roadmap/fe-consumer-gaps.md) FE-B6·B7 · Admin 일반 CS Conversation([`ops-phase2-ux-design.md`](../../../brit-admin/docs/ops-phase2-ux-design.md)) · 분쟁 채팅은 거래 도메인

---

## 0. MVP 고정 (2026-12-03)

착수는 이 범위만. 나머지(§3 전 주제·실채팅·Admin·하단 4탭 확정 등)는 **MVP 후**.

| 포함 (MVP) | 제외 (MVP 후) |
|------------|----------------|
| **FE-B7** — 거래 상세 「문의하기」→ `openSupportContact` | 실 CS 채팅 API · Admin Conversation |
| **FE-CS-MVP** — Support **허브 Activity** + **가이드 엔진**(질문→선택→리프) | 티켓/문의함 |
| ~~트리 2개만~~ → **FE-CS-2에서 7개** (§4.1–4.7) | — |
| 리프: `answer` · `deeplink` · `chat` 자리(→ **기존 안내 시트**/URL, 실채팅 아님) | 하단 탭 4칸 강제 (MVP는 허브 진입만 — 홈 퀵액션·B6에서 `push` Support) |
| ~~허브 기타 주제 시트~~ (FE-CS-2: 전 주제 가이드) | 분쟁을 일반 CS에 흡수 |

**MVP Done** (2026-12-03 구현 완료)

1. [x] 허브에서 로그인/PIN 가이드를 끝까지 돌릴 수 있다. (FE-CS-2: §4.3–4.7도 동일)  
2. [x] 딥링크 리프가 기존 화면(FindLoginId, Recovery, SecuritySettings, PIN change/reset)으로 간다. 로그인이 필요한 화면은 `promptAuth`로 감싼다.  
3. [x] `chat` 리프·「상담원과 채팅」은 **지금과 같은** `openSupportContact`(시트/URL). 컨텍스트에 `topic`·`leafId`를 싣는다.  
4. [x] FE-B7: 거래 상세 「문의하기」→ `SupportGuide` `trade-progress` (+`tradeId`, FE-CS-2).  
5. [x] Nest 일반 CS 채팅·Admin 신규 화면 **없음**.

**구현 파일 맵**

| 역할 | 경로 |
|------|------|
| 허브 Activity (`/support`) | `src/activities/SupportActivity.tsx` · `features/support/hooks/useSupportHubScreen.ts` |
| 가이드 Activity (`/support/:topic`) | `src/activities/SupportGuideActivity.tsx` · `features/support/hooks/useSupportGuideScreen.ts` |
| 가이드 데이터·엔진 | `features/support/guide/` — `types` · `engine` · `topics` · `trees/*` (login·pin·bank·progress·history·market·notify) |
| 엔진 검증 | `npx tsx src/features/support/guide/engine.spec.ts` (트리 무결성 + 대표 경로) |
| 대화 UI | `features/support/components/` — `GuideBubbles` · `GuideActions` · `SupportTopicIcon` · `support-guide.css` |
| 카피 | `features/support/copy.ts` (트리 본문은 트리 파일) |
| 상담 진입 | `openSupportContact.ts` · `supportContact.store.ts` · `SupportContactSheet` |

**UI 원칙 (MVP)**

- 허브: 설정 화면과 같은 SEED `List`·`ListButtonItem`·`ListHeader` · 분쟁 안내 `Callout` · 하단 「상담원과 채팅하기」(`BottomActionButton` neutralWeak).
- 가이드: 챗봇형 대화 로그. 도우미 말풍선(`bg.neutralWeak`) · 내 답 말풍선(`bg.brandWeak`) · 선택지는 전체 폭 `ActionButton` neutralWeak · 이동은 brandSolid · 「이전 질문」「처음부터」 ghost.
- 새 트리 추가 = `trees/*.ts` 작성 + `SUPPORT_GUIDE_TOPICS`에 등록 + spec 실행.

**권장 착수 순서:** FE-B7 → FE-CS-MVP → FE-CS-2(트리 7개) → 채팅 API/Admin → FE-CS-3.

---

## 1. 목적 · 확정 정책

고객이 **경우의 수를 따라가며** 답을 찾고(챗봇형 가이드), 그래도 안 되면 **상담원 채팅**으로 이어진다.  
「문의 남기기」티켓 UX는 **쓰지 않는다.**

| 층 | 무엇인지 | 역할 | MVP |
|----|----------|------|-----|
| **가이드(챗봇형)** | 주제 → 분기 질문 → 답·딥링크 | 1차. *생길 수 있는 변수만* | **포함** (트리 7개, FE-CS-2) |
| **상담 채팅** | 운영자와 대화 | 가이드 끝·「해당 없음」 | **자리만** → 시트/URL. 실채팅은 후속 |
| **분쟁 채팅** | 거래 상대 이의 | 기존 Dispute | 변경 없음 |
| **외부 URL** | `VITE_SUPPORT_CONTACT_URL` | 보조 | FE-B6 유지 |

원칙: **가이드로 답 찾기 → (필요 시) 채팅.** 티켓 없음. MVP에서는 채팅 = 기존 CS 진입.

---

## 2. 진입점 (현행 → 목표)

### 현행 (FE-CS-MVP 이후)

| 진입 | 동작 |
|------|------|
| 홈 퀵액션 「고객센터」 | `push('Support')` 허브 |
| My 「기타 › 고객센터」 | `push('Support')` 허브 |
| 복구 pin / PIN 재설정 verify (B6) | `openSupportContact` 시트/URL **바로** — 이미 가이드를 지나온 상황이라 허브로 보내지 않는다 |
| 거래 상세 「문의하기」 (B7) | `push('SupportGuide', { topic: 'trade-progress', tradeId })` — chat 리프에 tradeId 유지 |
| 하단 탭 | 홈 · 거래내역 · MY (고객센터 탭 **없음**) |

### 목표 IA

**현행 (FE-CS-2)**

```text
홈 퀵액션 / My 고객센터
    └─ push Support 허브
         ├─ 가이드 트리 7개 (§4.1–4.7)
         └─ 하단: 상담원과 채팅 → openSupportContact (시트/URL)
거래 상세 문의하기 → SupportGuide trade-progress (+tradeId)
```

**후속 (전체 목표)**

```text
하단: 홈 | 거래내역 | 고객센터 | MY (선택)
    └─ 허브 + 전 주제 트리 + 실 상담 채팅 (FE-CS-3)
```

---

## 3. 주제 메뉴 (1단 — 생길 수 있는 변수만)

허브 1단은 **실제 앱에서 발생하는 의도**만 둔다. 장식용·희귀 메뉴는 넣지 않는다.

| ID | 주제 (고객 말) | 가이드 트리 | 사람 도움 |
|----|----------------|-------------|-----------|
| `account.login` | 로그인·아이디·비밀번호 | §4.1 | 채팅 |
| `account.pin` | 거래 PIN | §4.2 | 채팅 |
| `account.bank` | 계좌·가입 심사 | §4.3 | 채팅 |
| `trade.progress` | 진행 중 거래·입금 | §4.4 | 채팅(+거래 컨텍스트) |
| `trade.dispute` | 상대와 다툼 | → **분쟁** 플로우 | 분쟁 채팅 |
| `trade.history` | 거래내역·잔액 | §4.5 | 채팅 |
| `market.partner` | 거래소·업체 연결·충전/환전 | §4.6 | 채팅 |
| `app.notify` | 알림·앱 이용 | §4.7 | 채팅 |

구현 시 주제 ID는 채팅 시작 메타(`topic`, `leafId`, 선택 `tradeId`)로 Admin에 넘긴다.

---

## 4. 가이드 트리 (챗봇형 분기)

각 트리는 **질문 → 선택지 → 다음 노드**.  
리프 타입: `answer`(문구) · `deeplink`(앱 화면) · `chat`(상담 채팅) · `dispute`(분쟁).

「해당 없음 / 잘 모르겠어요」는 거의 모든 분기 끝에 두고 → **`chat`**.

### 4.1 로그인·아이디·비밀번호 (`account.login`)

```text
Q. 어떤 상황인가요?
├─ 아이디를 모르겠어요 → deeplink FindLoginId
├─ 비밀번호를 모르겠어요
│     Q. 거래 PIN은 기억나나요?
│     ├─ 네 → deeplink AccountRecovery
│     └─ 아니요 → answer「로그인 후 설정에서 PIN 재설정은 가능해요.
│                    지금은 비밀번호 재설정에 PIN이 필요해요.」
│                    + chat「상담원에게 도움 요청」
├─ 가입했는데 로그인이 안 돼요
│     Q. 화면에 승인 대기 안내가 보이나요?
│     ├─ 네 → answer「승인되면 로그인해 주세요.」
│     └─ 아니요 / 반려됐어요 → chat
└─ 다른 기기에서 로그인이 이상해요 → deeplink SecuritySettings
      + answer「다른 기기 종료를 먼저 해보세요.」
      + 계속 이상하면 chat
```

### 4.2 거래 PIN (`account.pin`)

```text
Q. 무엇을 하고 싶으세요?
├─ PIN을 바꾸고 싶어요 → deeplink TradeSettings / TransactionPin change
├─ PIN을 잊었어요 (로그인된 상태) → deeplink TransactionPin reset
│     (실패를 여러 번 하면) → chat
└─ 복구 중인데 PIN을 모르겠어요 → answer + chat
```

### 4.3 계좌·가입 심사 (`account.bank`)

```text
Q. 어떤 상황인가요?
├─ 계좌를 바꾸고 싶어요 → deeplink 계좌 변경 + answer「심사 후 반영」
├─ 심사가 너무 길어요 / 결과가 이상해요 → chat
└─ 가입이 반려됐어요 → chat
```

### 4.4 진행 거래·입금 (`trade.progress`)

```text
Q. 지금 어떤 상태인가요?
├─ 진행 중인 거래를 찾고 싶어요 → deeplink 홈/Trade
├─ 입금했는데 반영이 안 돼요
│     Q. 입금자명·금액을 거래 안내와 같게 보냈나요?
│     ├─ 잘 모르겠어요 → answer「입금 정보 확인 방법」+ deeplink 해당 Trade
│     ├─ 같게 보냈어요 · 시간이 지났어요 → chat (tradeId 첨부)
│     └─ 다르게 보냈어요 → answer「불일치 안내」+ chat
├─ 상대가 응답이 없어요 → answer 만료·취소 정책 + deeplink Trade
│     + 정책 밖 요청이면 chat
└─ 사기·위험해 보여요 → chat (긴급) 또는 dispute 안내
```

### 4.5 거래내역·잔액 (`trade.history`)

```text
Q. 무엇이 궁금한가요?
├─ 과거 거래·영수증 → deeplink Transactions
├─ 잔액·판매 가능 금액이 이상해요 → answer (sellable 설명, FE-B9 정합) + 계속 이상하면 chat
└─ 특정 건을 운영에 확인하고 싶어요 → chat (가능하면 tradeId)
```

### 4.6 거래소·업체 (`market.partner`)

```text
Q. 어떤 도움이 필요하세요?
├─ Coin 사고/팔기 · 거래소 → answer + deeplink Market/Compose
├─ 업체 연결 코드 → deeplink PartnerLinks
├─ 연결이 안 돼요 → chat
└─ 충전·환전 오류 (제휴 화면) → answer「앱 내가 아닌 Embed」+ chat(+업체명)
```

### 4.7 알림·앱 (`app.notify`)

```text
Q. 어떤 문제인가요?
├─ 알림이 안 와요 → answer OS 권한·알림 설정 + deeplink 알림 설정
│     + 권한 OK인데 누락 → chat
├─ 설치·업데이트 → answer / 가이드 링크
└─ 약관·개인정보 → 문서 링크
```

### 4.8 분쟁 (`trade.dispute`) — 일반 가이드와 분리

```text
상대와 다툼 / 이의 → deeplink 분쟁 플로우 (기존 채팅)
일반 CS 채팅으로 흡수하지 않음.
```

---

## 5. 채팅으로 넘기는 시점

가이드 **리프가 `chat`이거나**, 사용자가 허브에서 「상담원과 채팅」을 고른 경우.

채팅 세션에 넘길 컨텍스트(권장):

- `topic` / `leafId` (어느 분기에서 왔는지)
- `tradeId` (거래·입금 계열)
- 로그인 사용자 ID (Admin 측)

**티켓으로 대체하지 않음.** Admin은 일반 CS **Conversation(채팅)** 큐로 받는다 (분쟁 Inbox와 모드만 분리).

---

## 6. Admin 대응

| 고객 | Admin |
|------|--------|
| 가이드만 종료 | 없음 |
| 일반 상담 채팅 | Workbench Conversation · 일반 CS 모드 (기존 Phase 4 `inquiry` 표현은 **채팅 큐**로 재해석. 티켓 폼 아님) |
| 분쟁 채팅 | Dispute Conversation · 분쟁 엔티티 |

**분쟁 테이블에 일반 상담을 넣지 않는다.**  
UI 셸(Queue / Chat / Inspector)은 재사용 가능.

---

## 7. 구현 페이즈

| 단계 | 내용 | 상태 |
|------|------|------|
| **Doc** | 가이드+채팅 정책 · **MVP 고정 §0** | 완료 |
| **FE-B7** | 거래 상세 → CS 헬퍼 | 완료 (2026-12) |
| **FE-CS-MVP** | 허브 + 가이드 엔진 + 트리 2개 + 홈/My→허브 · `chat`→시트 | 완료 (2026-12) |
| **FE-CS-2** | 나머지 주제 트리 §4.3–4.7 · `GuideDeeplink` 확장 · B7→진행 거래 가이드 | 완료 (2026-12) |
| **API/AD-CS** | 일반 CS 채팅 + Admin Conversation | 트랙 A |
| **FE-CS-3** | `chat` 리프 → 실채팅 + topic/leafId | API/AD-CS 뒤 |
| (선택) 하단 탭 | 홈 · 거래내역 · 고객센터 · MY | 제품 결정 필요 |
| 임시 채널 | `VITE_SUPPORT_CONTACT_URL` 값 채우기 (코드 변경 없음) | 운영 결정 시 |

**FE-CS-2 작업 단위**

1. `guide/trees/` 에 트리 파일 추가 (§4.3 계좌·가입 → §4.4 진행 거래 → §4.5 잔액 → §4.6 거래소·업체 → §4.7 알림).
2. `GuideDeeplink`에 이동 대상 추가: `ChangeBankAccount` · `Trade`(tradeId) · `Transactions` · `Market` · `PartnerLinks` · `NotificationSettings`.
3. `topics.ts`에서 주제를 `SUPPORT_CHAT_TOPICS` → `SUPPORT_GUIDE_TOPICS`로 옮긴다.
4. `engine.spec.ts`로 무결성 확인.

콘텐츠 원칙: 분기는 **실제 생기는 변수만**. 새 케이스는 운영 피드백 후 노드 추가.

---

## 8. 카피 톤

- 허브: 「무엇을 도와드릴까요?」+ 주제 7개 가이드.  
- 가이드 중: 짧은 질문 + 큰 선택 버튼 (챗봇 턴).  
- 리프 답변: 한두 문장 + 「이 화면으로 이동」.  
- 채팅 CTA: 「상담원과 채팅하기」— MVP에서는 안내 시트/URL.  
- 분쟁: 일반 가이드에 넣지 않고 거래 분쟁 플로우로.
