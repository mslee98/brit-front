import { getTopActivitySnapshot } from '../../../stackflow/plugins/bottomNavChromePlugin'
import { actions } from '../../../stackflow/stackflow'

/** 고객센터 실채팅 입장. */
export function openSupportChatById(
  conversationId: string,
  options?: { animate?: boolean },
): void {
  const top = getTopActivitySnapshot()
  if (top?.name === 'SupportChat' && top.params?.conversationId === conversationId) {
    return
  }
  actions.push('SupportChat', { conversationId }, { animate: options?.animate ?? true })
}
