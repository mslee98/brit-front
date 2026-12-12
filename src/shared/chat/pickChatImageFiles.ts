const CHAT_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

/** 한 번에 보낼 수 있는 사진 수 */
export const MAX_CHAT_IMAGE_FILES = 8

/** 파일 선택·붙여넣기·끌어 놓기에서 서버가 받는 jpeg/png/webp만 골라 최대 8장 */
export function pickChatImageFiles(files: FileList | File[] | null | undefined): File[] {
  if (!files) return []
  return [...files].filter((file) => CHAT_IMAGE_MIME_TYPES.has(file.type)).slice(0, MAX_CHAT_IMAGE_FILES)
}
