/**
 * 알림·앱 이용 가이드 — support.md §4.7
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const APP_NOTIFY_TREE: GuideTree = {
  topic: 'app-notify',
  title: '알림·앱 이용',
  rootId: 'notify.root',
  nodes: {
    'notify.root': {
      kind: 'question',
      id: 'notify.root',
      prompt: '어떤 문제인가요?',
      choices: [
        { id: 'push', label: '알림이 안 와요', next: 'notify.push' },
        { id: 'install', label: '설치·업데이트가 궁금해요', next: 'notify.install' },
        { id: 'policy', label: '약관·개인정보가 궁금해요', next: 'notify.policy' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'notify.chat' },
      ],
    },
    'notify.push': {
      kind: 'leaf',
      id: 'notify.push',
      message:
        '휴대폰의 알림 권한과 앱 알림 설정을 확인해 주세요. 권한이 켜져 있는데도 안 오면 상담원에게 알려 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '알림 설정 열기',
          target: { activity: 'NotificationSettings' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'notify.install': {
      kind: 'leaf',
      id: 'notify.install',
      message:
        '홈 상단의 설치 안내를 따라 홈 화면에 추가하면 앱처럼 쓸 수 있어요. 브라우저를 최신으로 유지해 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '홈으로 가기',
          target: { activity: 'Home' },
          requiresAuth: false,
        },
        CHAT,
      ],
    },
    'notify.policy': {
      kind: 'leaf',
      id: 'notify.policy',
      message: '약관·개인정보 처리는 설정과 가입 과정에서 확인할 수 있어요. 더 궁금하면 상담원에게 물어봐 주세요.',
      actions: [CHAT],
    },
    'notify.chat': {
      kind: 'leaf',
      id: 'notify.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
