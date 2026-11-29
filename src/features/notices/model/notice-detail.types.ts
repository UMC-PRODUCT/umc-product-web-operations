import type { Notice } from "./types"

export type NoticeImageAsset = {
  alt: string
  id: string
  src: string
}

export type NoticeLinkAttachment = {
  id: string
  title: string
  url: string
}

export type NoticeVoteOptionVoter = {
  displayName: string
  id: string
  orgMeta: string
}

export type NoticePollOption = {
  id: string
  isSelected?: boolean
  label: string
  progressPercent: number
  voteCount: number
  /** 기명투표 시 옵션별 투표자 (API `selectedMembers`) */
  voters?: NoticeVoteOptionVoter[]
}

export type NoticePoll = {
  id: string
  options: NoticePollOption[]
  participantCount: number
  isAnonymous: boolean
  periodLabel: string
  settingsLabel: string
  status: "in_progress" | "closed"
  title: string
}

export type NoticeDetail = Notice & {
  authorDisplay: string
  body: string
  images: NoticeImageAsset[]
  links: NoticeLinkAttachment[]
  poll?: NoticePoll
  targetDisplay: string
  /** `createdAt`보다 `updatedAt`이 늦을 때만 상세 메타에 수정 일시 표시 */
  hasBeenUpdated: boolean
  updatedAt: string
}

/** TODO: API 연동 시 제거. 공지 상세 이미지 불러오기 인라인 토스트 (Figma 525:7982–7984) */
export type NoticeImageLoadState = "pending" | "loading" | "success"

/** @deprecated QA용 `?imageLoadOutcome=error|success` — `imageLoadState`로 대체 */
export type NoticeImageLoadOutcome = "error" | "success"
