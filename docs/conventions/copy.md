# 카피 · AlertDialog 줄바꿈

소비 UX 해요체·버튼 라벨은 [`.cursor/rules/consumer-ux.mdc`](../../.cursor/rules/consumer-ux.mdc), 타이포 토큰은 [`typography.md`](./typography.md).

## AlertDialog / BottomSheet 본문

SEED `AlertDialogDescription`은 들여쓰기·개행을 그대로 넘길 수 있다. **소스 들여쓰기가 화면에 보이지 않게** 쓴다.

### 허용

```ts
// 한 문장
description: '계좌 입금 내역을 확인했을 때만 눌러 주세요.'

// 두 문장 — 명시적 \\n (앞뒤 공백 없음)
description: "구매자가 '입금했어요'를 누르면\n입금 내역을 확인해 주세요."

// 여러 줄 UI가 필요하면 split
copy.description.split('\n').map((line) => (
  <Text key={line} textStyle="t5Regular" color="fg.neutralMuted">
    {line}
  </Text>
))
```

### 금지

```ts
// 들여쓴 템플릿 리터럴 — 앞 공백이 description에 포함됨
description: `
  첫 줄이에요.
  둘째 줄이에요.
`

// JSX 안 들여쓴 템플릿
<AlertDialogDescription>
  {`
    첫 줄
    둘째 줄
  `}
</AlertDialogDescription>
```

### 관례

- 카피는 feature `copy/*.ts`에 두고 JSX에 장문을 하드코딩하지 않는다
- AlertDialog 왼쪽 액션 라벨은 **「닫기」** (`docs/domains/auth.md`)
- 파괴적 확인만 AlertDialog. 알림 Inbox 탭은 Dialog 없이 바로 이동 (`resolveNotificationDestination`)
