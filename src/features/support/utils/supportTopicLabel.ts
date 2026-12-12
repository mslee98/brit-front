import { SUPPORT_GUIDE_TOPICS } from '../guide/topics'

/** 상담 topic id → 화면 라벨. 주제 없이 연 상담은 1:1 상담으로 부른다. */
export function supportTopicLabel(topic: string | null): string {
  return SUPPORT_GUIDE_TOPICS.find((item) => item.id === topic)?.title ?? '1:1 상담'
}
