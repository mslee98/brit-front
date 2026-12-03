/**
 * 로그인·아이디·비밀번호 가이드 — support.md §4.1
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const ACCOUNT_LOGIN_TREE: GuideTree = {
  topic: 'account-login',
  title: '로그인·아이디·비밀번호',
  rootId: 'login.root',
  nodes: {
    'login.root': {
      kind: 'question',
      id: 'login.root',
      prompt: '어떤 상황인가요?',
      choices: [
        { id: 'forgot-id', label: '아이디를 모르겠어요', next: 'login.find-id' },
        { id: 'forgot-password', label: '비밀번호를 모르겠어요', next: 'login.password' },
        { id: 'cannot-login', label: '가입했는데 로그인이 안 돼요', next: 'login.approval' },
        { id: 'other-device', label: '다른 기기 로그인이 이상해요', next: 'login.devices' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'login.chat' },
      ],
    },
    'login.find-id': {
      kind: 'leaf',
      id: 'login.find-id',
      message: '가입할 때 쓴 휴대폰 번호와 계좌 정보로 아이디를 찾을 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '아이디 찾기',
          target: { activity: 'FindLoginId' },
          requiresAuth: false,
        },
        CHAT,
      ],
    },
    'login.password': {
      kind: 'question',
      id: 'login.password',
      prompt: '거래 PIN은 기억나세요?',
      choices: [
        { id: 'yes', label: '네, 기억나요', next: 'login.recovery' },
        { id: 'no', label: '아니요, 기억나지 않아요', next: 'login.recovery-no-pin' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'login.chat' },
      ],
    },
    'login.recovery': {
      kind: 'leaf',
      id: 'login.recovery',
      message: '본인 확인과 거래 PIN으로 비밀번호를 다시 만들 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '비밀번호 재설정',
          target: { activity: 'AccountRecovery' },
          requiresAuth: false,
        },
        CHAT,
      ],
    },
    'login.recovery-no-pin': {
      kind: 'leaf',
      id: 'login.recovery-no-pin',
      message:
        '지금은 비밀번호를 다시 만들 때 거래 PIN이 필요해요. 상담원에게 상황을 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
    'login.approval': {
      kind: 'question',
      id: 'login.approval',
      prompt: '로그인하면 승인 대기 안내가 보이나요?',
      choices: [
        { id: 'waiting', label: '네, 승인 대기라고 나와요', next: 'login.wait-approval' },
        { id: 'rejected', label: '반려됐다고 나와요', next: 'login.chat' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'login.chat' },
      ],
    },
    'login.wait-approval': {
      kind: 'leaf',
      id: 'login.wait-approval',
      message: '가입 심사 중이에요. 승인되면 알림으로 알려 드리고, 그때부터 거래할 수 있어요.',
      actions: [{ kind: 'chat', label: '심사가 너무 오래 걸려요' }],
    },
    'login.devices': {
      kind: 'leaf',
      id: 'login.devices',
      message:
        '로그인 및 보안에서 모르는 기기의 로그인을 먼저 종료해 보세요. 그래도 이상하면 상담원에게 알려 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '로그인 기기 확인',
          target: { activity: 'SecuritySettings' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'login.chat': {
      kind: 'leaf',
      id: 'login.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
