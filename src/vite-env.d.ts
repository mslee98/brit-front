/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
  /** 다른 origin일 때만. 없으면 same-origin (`/v1`, Vite 프록시). */
  readonly VITE_API_BASE_URL?: string
  /** `true`면 Nest 대신 mock. 기본은 Nest. */
  readonly VITE_USE_MOCK?: string
  /** 고객센터 외부 URL. 비우면 안내 시트(FE-B6). */
  readonly VITE_SUPPORT_CONTACT_URL?: string
  /** mock 전용. `false`면 `/auth/me` 거래 권한을 끈다 (FE-B8 확인용). */
  readonly VITE_MOCK_CAN_TRADE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
