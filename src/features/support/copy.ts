/**
 * 고객센터 허브·가이드 공통 문구. 가이드 트리 본문은 guide/trees/* 에 둔다.
 */
export const SUPPORT_COPY = {
  hubTitle: '고객센터',
  hubHeading: '무엇을 도와드릴까요?',
  hubDescription: '상황을 고르면 바로 할 수 있는 방법을 알려드려요.',
  guideSectionHeader: '자주 찾는 도움',
  chatSectionHeader: '그 외 문의',
  myConversationsHeader: '내 상담',
  disputeNotice: '상대와 문제가 생겼다면 거래 화면의 분쟁 채팅을 이용해 주세요.',
  botName: 'Brit 도우미',
  undo: '이전 질문',
  restart: '처음으로',
  end: '상담 종료',
  endedReply: '상담을 종료했어요. 궁금한 게 생기면 언제든 다시 물어봐 주세요.',
  restartAfterEnd: '처음부터 다시 시작하기',
  endedNotice: '상담이 종료됐어요.',
} as const

/** 상담 상태(서버 SupportConversationStatus) → 사용자 라벨 */
export const SUPPORT_CONVERSATION_STATUS_LABEL: Record<string, string> = {
  OPEN: '접수됐어요',
  ASSIGNED: '상담 중이에요',
  WAITING_USER: '답장이 필요해요',
  WAITING_OPS: '답변을 기다리고 있어요',
  ESCALATED: '분쟁 채팅으로 옮겨졌어요',
  CLOSED: '종료됐어요',
}
