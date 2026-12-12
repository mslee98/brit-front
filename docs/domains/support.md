# 고객센터 (Support) · 가이드 플로우 + 채팅

작성: 2026-12-03 · 개정: 제품 확정 — **문의(티켓) 없음. 사람 도움 = 채팅.** · **MVP 고정(§0).** · **실채팅·Admin Inquiry 설계(§9–§15).**  
범위: 소비자 고객센터 IA · 가이드 · **일반 CS 채팅 계약**(API/Admin 포함).  
관련: [`fe-consumer-gaps.md`](../roadmap/fe-consumer-gaps.md) · Admin [`ops-phase2-ux-design.md`](../../../brit-admin/docs/ops-phase2-ux-design.md) §9·Phase 4 · [`ops-workbench-backlog.md`](../../../brit-admin/docs/ops-workbench-backlog.md) AD-CS · 분쟁 채팅은 거래 도메인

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
3. [x] `chat` 리프·「상담원과 채팅」→ `openSupportContact` (**FE-CS-3** 실채팅 · 폴백 시트/URL). 컨텍스트에 `topic`·`leafId`를 싣는다.  
4. [x] FE-B7: 거래 상세 「문의하기」→ `SupportGuide` `trade-progress` (+`tradeId`, FE-CS-2).  
5. [x] Nest CS REST · Admin Inquiry · 소비자 `SupportChat` (**API-CS · AD-CS · FE-CS-3**).

**구현 파일 맵**

| 역할 | 경로 |
|------|------|
| 허브 Activity (`/support`) | `src/activities/SupportActivity.tsx` · `features/support/hooks/useSupportHubScreen.ts` |
| 가이드 Activity (`/support/:topic`) | `src/activities/SupportGuideActivity.tsx` · `features/support/hooks/useSupportGuideScreen.ts` |
| 실채팅 Activity (`/support/chat/:id`) | `src/activities/SupportChatActivity.tsx` · `features/support/hooks/useSupportChatScreen.ts` |
| 가이드 데이터·엔진 | `features/support/guide/` — `types` · `engine` · `topics` · `trees/*` (login·pin·bank·progress·history·market·notify) |
| 엔진 검증 | `npx tsx src/features/support/guide/engine.spec.ts` (트리 무결성 + 대표 경로) |
| 대화 UI | `features/support/components/` — `GuideBubbles` · `GuideActions` · `SupportTopicIcon` · `support-guide.css` |
| 카피 | `features/support/copy.ts` (트리 본문은 트리 파일) |
| 상담 진입·API | `openSupportContact.ts` · `api/supportConversations.api.ts` · `supportContact.store.ts` · `SupportContactSheet` (폴백) |

**UI 원칙 (MVP)**

- 허브: 설정 화면과 같은 SEED `List`·`ListButtonItem`·`ListHeader` · 분쟁 안내 `Callout`. 하단 상담 CTA는 두지 않는다 — 상담원 연결은 가이드(QnA)를 거쳐 리프의 「상담원과 채팅하기」로만 들어간다(진행 중인 상담은 「내 상담」에서 다시 연다).
- 가이드: 메신저형 대화 로그(공용 `ChatBubble`·`ChatAvatar`). 도우미는 회색 말풍선 + 헤드셋 아바타, 내 답은 파란 말풍선, 턴마다 시각 표시.
  - 선택지·바로 가기: 테두리 카드 안 SEED `List`·`ListButtonItem`(글씨 `fg.brand`).
  - 빠른 버튼(`bg.brandWeak` + `fg.brand`): 「상담원과 채팅하기」(리프에 chat 액션이 있을 때) · 「이전 질문」「처음으로」 · 「상담 종료」.
  - 상담 종료: 내 말풍선 → 도우미 안내 + 「처음부터 다시 시작하기」 → 「상담이 종료됐어요.」 알약. 별점 평가는 넣지 않는다(결정 2026-12-13).
- 새 트리 추가 = `trees/*.ts` 작성 + `SUPPORT_GUIDE_TOPICS`에 등록 + spec 실행.

**권장 착수 순서:** ~~FE-B7 → FE-CS-MVP → FE-CS-2 → API-CS → AD-CS → FE-CS-3~~. 후속: migration·ops-summary·소켓 (§14.4).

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

채팅 세션 생성·재개 시 넘길 컨텍스트(**필수 메타**):

| 필드 | 출처 | Admin 사용 |
|------|------|------------|
| `topic` | 허브/가이드 주제 ID (`account.login` …) | Queue 필터·헤더 라벨 |
| `leafId` | 가이드 리프 노드 ID | 「어느 답을 이미 봤는지」 |
| `tradeId?` | B7·진행거래 트리 | Inspector Trade 요약 |
| `userId` | JWT | Inspector User · 배정 |
| `source` | `guide-chat` · `hub-cta` · `transaction-detail` · … | 유입 분석·우선순위 |

**티켓으로 대체하지 않음.** Admin은 일반 CS **Conversation(Inquiry)** 큐로 받는다 (분쟁 Inbox와 **모드만** 분리, 데이터는 분리).

세션 재사용: 동일 `userId` + 열린(OPEN/ASSIGNED/WAITING_*) Conversation이 있으면 **신규 대신 기존에 메시지·메타 병합**. 중복 큐 폭증 방지.

---

## 6. Admin 대응 (요약)

| 고객 | Admin |
|------|--------|
| 가이드만 종료 | 없음 |
| 일반 상담 채팅 | Workbench `?type=inquiry` · Conversation(Inquiry) |
| 분쟁 채팅 | `?type=dispute` · Conversation(Dispute) · `trade_disputes` |

**분쟁 테이블에 일반 상담을 넣지 않는다.**  
UI 셸(Queue / Chat / Inspector)은 재사용. 상세는 §9–§13 · Admin [`ops-phase2-ux-design.md`](../../../brit-admin/docs/ops-phase2-ux-design.md) §9·Phase 4.

---

## 7. 구현 페이즈

| 단계 | 내용 | 상태 |
|------|------|------|
| **Doc** | 가이드+채팅 정책 · **MVP 고정 §0** · **실채팅 설계 §9–§15** | 완료 (2026-12) |
| **FE-B7** | 거래 상세 → CS 헬퍼 | 완료 (2026-12) |
| **FE-CS-MVP** | 허브 + 가이드 엔진 + 트리 2개 + 홈/My→허브 · `chat`→시트 | 완료 (2026-12) |
| **FE-CS-2** | 나머지 주제 트리 §4.3–4.7 · `GuideDeeplink` 확장 · B7→진행 거래 가이드 | 완료 (2026-12) |
| **API-CS** | SupportConversation·Message REST (§14.1). 소켓은 후속(폴링 가능) | **API 완료** (2026-12) · migration 적용 필요 |
| **AD-CS** | Workbench `type=inquiry` Conversation 셸 (§14.2) | **Admin 완료** (2026-12) |
| **FE-CS-3** | `chat` 리프 → 실채팅 + 메타 (§14.3) | **FE 완료** (2026-12) |
| (선택) 하단 탭 | 홈 · 거래내역 · 고객센터 · MY | 제품 결정 필요 |
| 임시 채널 | `VITE_SUPPORT_CONTACT_URL` 값 채우기 (코드 변경 없음) | 운영 결정 시 · API-CS 전까지 |

콘텐츠 원칙: 분기는 **실제 생기는 변수만**. 새 케이스는 운영 피드백 후 노드 추가.

---

## 8. 카피 톤

- 허브: 「무엇을 도와드릴까요?」+ 주제 7개 가이드.  
- 가이드 중: 짧은 질문 + 큰 선택 버튼 (챗봇 턴).  
- 리프 답변: 한두 문장 + 「이 화면으로 이동」.  
- 채팅 CTA: 「상담원과 채팅하기」— 가이드 리프에서만 노출(허브 하단 CTA 없음). 실채팅 후엔 Conversation 화면.  
- 분쟁: 일반 가이드에 넣지 않고 거래 분쟁 플로우로.

---

## 9. 실채팅 목표 아키텍처 (권장 · 확정 방향)

Admin Phase 2와 맞춘 **북극**. 구현 전 스키마는 여기서 계약 의도를 고정하고, Prisma/DTO는 API-CS 착수 시 확정한다.

```text
[소비자 앱]
  Support 허브 → Guide(§4)
       │ chat 리프 / 「상담원과 채팅」
       ▼
  Support Conversation Activity (FE-CS-3)
       │ POST 생성·재개 + topic / leafId / tradeId?
       ▼
[API-CS]
  support_conversations + support_messages
  (trade_disputes / dispute messages 와 테이블·소켓 네임스페이스 분리)
       ▼
[Admin AD-CS]
  /workbench?type=inquiry&id=…
  Queue | Conversation(Inquiry) | Inspector(User ± Trade)
       │ escalate (링크만, 종결 상태 공유 금지)
       ├─ Dispute Conversation
       ├─ Investigation (Trade)
       ├─ Review (가입·계좌)
       └─ Recovery (RECON / exchange)
```

### 9.1 왜 이 방향인가

1. **운영 습관:** 분쟁 Inbox와 같은 Queue/Main/Inspector → 교육·전환 비용 최소.  
2. **업무 오염 방지:** 문의 DONE ≠ 분쟁 resolve ≠ 거래 COMPLETED. 테이블·종결·권한 분리.  
3. **가이드 메타 = 초동 품질:** `topic`/`leafId`/`tradeId`가 Queue·Inspector에 바로 오름.  
4. **티켓 거부:** Phase 4 `inquiry`는 **채팅 큐**. 담당·SLA만 있는 폼 티켓은 Admin 강점(채팅·Inspector)을 못 씀.  
5. **도메인 조치는 전용 Workspace:** 채팅에서 승인·settle·강제완료 금지 (§12).

### 9.2 하지 않는 것

| 금지 | 이유 |
|------|------|
| `trade_disputes`에 일반 문의 row | 종결·원장 검증·권한이 섞임 |
| 티켓(문의함) UX | 제품·Admin 정책과 불일치 |
| 주제마다 Admin 페이지 분리 | Workbench 큐·멀티태스킹 파편화 |
| 외부 채널만 장기 SoT | `topic`/`tradeId`·감사·인계가 Brit 밖 |
| Inquiry에서 심사 승인·settle·분쟁 판결 | Workspace 유형 강제 금지와 동일 |

---

## 10. 데이터 · API 계약 (초안)

> 경로·필드명은 구현 시 Swagger/DTO로 확정. 아래는 **계약 의도**.

### 10.1 엔티티

```ts
// 일반 CS 세션 — 분쟁 엔티티와 분리
type SupportConversation = {
  id: string
  userId: string
  status: SupportConversationStatus // §11
  opsStatus: OpsStatus              // QUEUED|IN_PROGRESS|WAITING_EXTERNAL|ON_HOLD|DONE (Admin 가상→서버화)
  topic: string | null              // account.login …
  leafId: string | null
  tradeId: string | null
  source: string | null
  assigneeAdminId: string | null
  escalatedDisputeId: string | null // 링크만
  escalatedTo: 'DISPUTE' | 'REVIEW' | 'INVESTIGATION' | 'RECOVERY' | null
  lastMessageAt: string
  createdAt: string
  closedAt: string | null
}

type SupportMessage = {
  id: string
  conversationId: string
  authorType: 'USER' | 'ADMIN' | 'SYSTEM'
  authorId: string | null           // userId 또는 adminId
  body: string
  isInternal: boolean               // true면 고객 API에서 숨김
  createdAt: string
}
```

공통 Case(`ops_cases`)는 **1차에서 도입하지 않음.** 담당·보류·SLA가 여러 도메인에 필요할 때 Phase 4 후반에 재검증 (Admin 문서와 동일).

### 10.2 소비자 API

| Method | Path | 의도 |
|--------|------|------|
| `POST` | `/support/conversations` | 생성 또는 **열린 세션 재사용**. body: `topic?`, `leafId?`, `tradeId?`, `source?` |
| `GET` | `/support/conversations` | 내 목록 (열린 것 우선) |
| `GET` | `/support/conversations/:id` | 요약 + 메타 |
| `GET` | `/support/conversations/:id/messages` | 페이지 · `isInternal` 제외 |
| `POST` | `/support/conversations/:id/messages` | 고객 메시지 (`isInternal` 불가) |

인증: 로그인 사용자. 게스트 허브는 가이드만 — **실채팅은 로그인 후** (미로그인 chat → 로그인 유도 후 생성).

### 10.3 Admin API

| Method | Path | 의도 |
|--------|------|------|
| `GET` | `/admin/support/conversations` | Queue. query: `status`, `topic`, `assignee`, `unassigned`, `hasTrade`, page |
| `GET` | `/admin/support/conversations/:id` | 상세 + 유저·trade 요약 힌트 |
| `GET` | `/admin/support/conversations/:id/messages` | 내부메모 포함 |
| `POST` | `/admin/support/conversations/:id/messages` | body + `isInternal?` |
| `POST` | `/admin/support/conversations/:id/assign` | 배정 |
| `POST` | `/admin/support/conversations/:id/takeover` | 인계 (분쟁과 동일 패턴) |
| `POST` | `/admin/support/conversations/:id/hold` | `ON_HOLD` (도메인 status와 분리 가능) |
| `POST` | `/admin/support/conversations/:id/close` | 문의 종료 → DONE / CLOSED |
| `POST` | `/admin/support/conversations/:id/escalate` | body: `target`, `disputeId?` · status ESCALATED + 링크 |

`ops-summary` 확장(후속): `openInquiries`, `unassignedInquiries`.

### 10.4 실시간

- **네임스페이스 분리:** 분쟁 소켓과 공유하지 않음 (예: `/support` vs `/disputes`).  
- 1차: 짧은 폴링도 허용. 2차: WS `message.created` · `conversation.updated`.  
- 고객 앱: Admin 메시지 → 인앱 알림(후속 NT와 조율) + Conversation 화면 갱신.

### 10.5 분쟁 API와의 관계

분쟁 당사자 채팅(`/disputes/:id/messages`) 패턴을 **복제·축소**한다.  
Inquiry에는 **판결·강제완료·증빙 강제 요청** API를 두지 않는다.

---

## 11. 상태 · 종결 규칙

### 11.1 Conversation status (도메인)

| status | 의미 | 다음 |
|--------|------|------|
| `OPEN` | 고객이 열림 · 미배정 가능 | ASSIGNED / CLOSE |
| `ASSIGNED` | 담당 있음 | WAITING_USER / WAITING_OPS / ESCALATED / CLOSED |
| `WAITING_USER` | 고객 답 대기 | ASSIGNED / CLOSED |
| `WAITING_OPS` | 내부 확인·다른 큐 핸드오프 중 | ASSIGNED / ESCALATED / CLOSED |
| `ESCALATED` | 분쟁·Review 등으로 연결됨. **문의 스레드는 읽기·메모 가능, 종결은 별도** | CLOSED |
| `CLOSED` | 상담 종료 | 재오픈 정책은 후속(기본: 새 Conversation) |

### 11.2 Ops status (Admin UI · 도메인과 분리)

`QUEUED` / `IN_PROGRESS` / `WAITING_EXTERNAL` / `ON_HOLD` / `DONE`  
예: domain=`WAITING_USER` + ops=`WAITING_EXTERNAL`.  
**DONE/CLOSED = 상담 종료일 뿐.** Trade·Dispute·Review 상태를 바꾸지 않는다.

### 11.3 종결 불변식

1. Inquiry `close`는 Trade/Dispute/BankReview를 변경하지 않는다.  
2. Dispute `resolve`는 Inquiry를 자동 CLOSE하지 않는다 (원하면 명시 escalate 후 수동 CLOSE).  
3. `escalatedDisputeId`는 **FK 링크**. 문의 row를 분쟁 테이블에 복사하지 않는다.  
4. Review 승인/거절은 Review Workspace에서만. Inquiry는 안내·딥링크만.

---

## 12. Escalate · 핸드오프

| 고객 상황 | Inquiry에서 | 올바른 다음 | Inquiry status |
|-----------|-------------|-------------|-----------------|
| PIN·로그인 안내로 충분 | 답변 후 close | — | CLOSED |
| 입금 미반영 + tradeId | Inspector로 확인 | 필요 시 Investigation / 입금 Ops | WAITING_OPS → CLOSED |
| 「상대가 사기」 | escalate → Dispute 생성·연결 | Dispute Conversation | ESCALATED |
| 계좌 변경·가입 심사 | 「심사 큐에서 처리」안내 | Review 큐 deep-link | WAITING_OPS 또는 CLOSED |
| 업체 CHARGE/REDEEM 장애 | 안내 | Recovery(대사) | WAITING_OPS / ESCALATED |
| 원장·Coin 이상 | 조사 필요 | Investigation · 보정은 별도 승인 | WAITING_OPS |

강제 금지 (Admin §5와 동일): **심사를 채팅으로**, **정산·settle을 Inquiry로**, **분쟁 판결을 Inquiry 액션으로**.

---

## 13. Admin UX (`type=inquiry`)

### 13.1 Queue

- URL: `/workbench?type=inquiry` (통합 `type=all` 칩에도 포함 가능).  
- 행: 사용자(마스킹) · **topic 라벨** · leaf 한 줄 · 대기 시간 · 담당 · `tradeId` 배지.  
- 필터: topic · 미배정 · 내 담당 · trade 유무.  
- **assignee 의미 있음** (가입/계좌 가짜 미배정 금지 규칙과 구분 — 여기는 실제 배정 도메인).

### 13.2 Main = Conversation(Inquiry)

분쟁 Conversation 셸 재사용, 액션 축소:

- 채팅 타임라인 · (선택) 첨부 · **내부 메모**  
- 액션: 배정 / 인계 / 보류 / 외부 대기 / **문의 종료** / **escalate** / 관련 Review·Trade 열기  
- **없음:** 판결 · 강제완료 · 원장 이전 CTA

### 13.3 Inspector

1. User 요약 (상태·계좌·지갑 한 줄)  
2. `tradeId` 있으면 Trade 요약  
3. 가이드 경로: `topic` + `leafId`  
4. 최근 동종 문의 (같은 user, 짧게)

깊음: Inspector → Drawer 1겹 → Explorer 360 + `return=/workbench?type=inquiry&id=…`

### 13.4 멀티태스킹

분쟁과 동일: 최근 스택 5 · draft `sessionStorage` · takeover/stale 재조회.  
심사 끼어들기 시 Inquiry draft 보존 후 복귀.

---

## 14. 구현 슬라이스 (작업 단위)

### 14.1 API-CS ✅ (2026-12)

구현: `brit-api/src/modules/support/` · migration `1753660000000-CreateSupportConversations`.

| 완료 | 내용 |
|------|------|
| [x] | TypeORM `SupportConversationEntity` · `SupportMessageEntity` + migration |
| [x] | 소비자 `POST/GET /v1/support/conversations` (+ messages) |
| [x] | Admin `GET/POST /v1/admin/support/conversations` · assign/takeover/hold/close/escalate |
| [x] | 열린 세션 재사용 · 내부메모 숨김 · close≠Trade/Dispute |
| [x] | `support.service.spec.ts` (재사용·배정·내부메모·escalate) |
| [ ] | 소켓 `/support` (1차는 폴링) |
| [ ] | `ops-summary` inquiry 카운트 |
| [ ] | 배포 전 `migration:run` |

**Done(코드):** 소비자·Admin REST로 같은 conversation에 메시지를 주고받을 수 있고, close가 Trade에 영향 없음.

### 14.2 AD-CS ✅ (2026-12)

구현: `brit-admin` — `supportApi` · `InquiryConversationWorkspace` · Queue `type=inquiry`.

| 완료 | 내용 |
|------|------|
| [x] | `/workbench?type=inquiry` Queue (`fromInquiry` · 미배정/내 담당 scope) |
| [x] | Conversation: 배정·인수·보류·종료·escalate (판결/settle 없음) |
| [x] | Chat: 고객 메시지·내부 메모 · draft · 5s 폴링 |
| [x] | Inspector: topic/leafId · User · optional Trade · 분쟁 링크 |
| [ ] | `ops-summary` inquiry 카운트 (탭 배지) |
| [ ] | `/support` 소켓 |

**Done(코드):** S30 단순문의 Workbench 답변·종결 가능. 분쟁 테이블 미사용.

### 14.3 FE-CS-3

1. [x] `chat` 리프·허브 CTA → Support Conversation Activity (생성/재개).  
2. [x] 메타 `topic`/`leafId`/`tradeId`/`source` 전달.  
3. [x] 메시지 목록·전송 · Admin 메시지 수신 (**5초 폴링** · 소켓 후속).  
4. [x] `openSupportContact` 시트/URL은 **폴백**(API 실패·미로그인).  
5. [x] **Done:** 가이드 chat·허브 CTA → `SupportChat` · Admin Inquiry에 메타 표시.

**코드:** `supportConversations.api.ts` · `SupportChatActivity` · `useSupportChatScreen` · `openSupportContact` 실채팅 우선.

### 14.4 권장 순서 · 남은 일 (2026-12-06)

```text
~~API-CS~~ → ~~AD-CS~~ → ~~FE-CS-3~~
후속                    ├─ 배포/로컬: support 테이블·migration 정합
                       ├─ ops-summary openInquiries / unassignedInquiries
                       └─ /support 소켓 (폴링 대체)
(선택) 하단 탭 · VITE_SUPPORT_CONTACT_URL 임시 채널
```

통합 큐·다른 트랙 링크: [`backlog-checklist.md`](../roadmap/backlog-checklist.md) §10.

---

## 15. 운영 시나리오 · 수용 기준

| ID | 시나리오 | 통과 |
|----|----------|------|
| CS-S1 | PIN 단순 문의 | Inquiry 안내 → CLOSED. Trade/Dispute 불변 |
| CS-S2 | 입금 미반영 + tradeId | Inspector Trade 확인 → 안내 또는 Investigation. Inquiry만 CLOSE 가능 |
| CS-S3 | 사기 의심 | escalate → Dispute 링크. Inquiry=ESCALATED. 분쟁 resolve ≠ Inquiry 자동 CLOSE |
| CS-S4 | 계좌 변경 요청 | 채팅에서 승인 없음. Review deep-link |
| CS-S5 | 상담 중 가입 심사 | 스택 전환 · Inquiry draft 유지 · 복귀 |
| CS-S6 | 두 상담원 | takeover · stale 재조회 후 조치 |
| CS-S7 | 가이드 없이 허브 CTA | topic=null 가능. 세션 생성·배정 가능 |
| CS-S8 | 중복 탭에서 채팅 | 열린 세션 재사용 (conversation 1개) |

Admin 회귀: 기존 분쟁 Conversation·판결 플로우 불변.

---

## 변경 이력

| 날짜 | 내용 |
|------|------|
| 2026-12-03 | MVP·가이드 7주제 정책 |
| 2026-12-03 | FE-CS-2 완료 반영 |
| 2026-12-03 | §9–§15 실채팅·API·Admin Inquiry·슬라이스·수용 기준 추가 |
| 2026-12-03 | API-CS 구현 반영 (§14.1 Done · 소켓/ops-summary 후속) |
| 2026-12-03 | AD-CS Admin Inquiry Workbench 반영 (§14.2) |
| 2026-12-06 | FE-CS-3 소비자 실채팅 반영 (§14.3 Done · 폴링) |
