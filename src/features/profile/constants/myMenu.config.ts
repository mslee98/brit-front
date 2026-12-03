import { PARTNER_LINKS_MY_DETAIL } from '../../partners/copy'

export type MyMenuIconId =
  | 'bell'
  | 'receipt'
  | 'lock'
  | 'partners'

export type MyMenuActivityName =
  | 'NotificationCenter'
  | 'Transactions'
  | 'AccountSettings'
  | 'PartnerLinks'

export type MyMenuItemConfig = {
  id: string
  title: string
  icon: MyMenuIconId
  activity: MyMenuActivityName
  params?: Record<string, string>
  /** 고정 detail (동적 detailKey보다 우선하지 않음 — detailKey 없을 때 사용) */
  detail?: string
  /** 동적 detail — useMyScreen에서 resolve */
  detailKey?: 'unreadCount'
  /** 탭급 화면은 replace(하단 nav와 동일), 설정류는 push */
  navigationMode?: 'push' | 'replace'
}

export type MyMenuSectionConfig = {
  header: string
  items: MyMenuItemConfig[]
}

export const MY_TRADE_MENU_SECTION: MyMenuSectionConfig = {
  header: '내 거래',
  items: [
    {
      id: 'inbox',
      title: '알림함',
      icon: 'bell',
      activity: 'NotificationCenter',
      detailKey: 'unreadCount',
    },
    {
      id: 'transactions',
      title: '거래내역',
      icon: 'receipt',
      activity: 'Transactions',
      navigationMode: 'replace',
    },
  ],
}

export const MY_SECURITY_MENU_SECTION: MyMenuSectionConfig = {
  header: '계정 및 보안',
  items: [
    {
      id: 'partner-links',
      title: '연결된 업체',
      icon: 'partners',
      activity: 'PartnerLinks',
      detail: PARTNER_LINKS_MY_DETAIL,
    },
    {
      id: 'account-settings',
      title: '설정',
      icon: 'lock',
      activity: 'AccountSettings',
    },
  ],
}

export const MY_NAVIGABLE_SECTIONS: MyMenuSectionConfig[] = [
  MY_TRADE_MENU_SECTION,
  MY_SECURITY_MENU_SECTION,
]
