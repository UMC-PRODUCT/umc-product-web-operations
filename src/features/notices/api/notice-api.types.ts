import type { MemberPart } from "@/entities/member"

export type NoticeTab =
  | "CHALLENGER"
  | "ALL_STAFF"
  | "CENTRAL_MEMBER"
  | "SCHOOL_CORE"
  | "SCHOOL_PART_LEADER"

export type NoticePart = MemberPart

export type NoticeAuthorInfo = {
  gisuId?: number
  memberId?: number
  name?: string
  nickname?: string
  organizationId?: number
  organizationName?: string | null
  organizationType?: "CENTRAL" | "CHAPTER" | "SCHOOL" | null
  roleName?: string | null
  roleType?: string | null
}

export type NoticeTargetInfo = {
  targetNoticeTab: NoticeTab
  targetChapterId?: number | null
  targetGisuId?: number | null
  targetParts?: NoticePart[]
  targetSchoolId?: number | null
}

export type GetNoticeSummaryResponse = {
  author?: NoticeAuthorInfo | null
  authorChallengerId?: number
  authorMemberId?: number
  authorName?: string
  authorNickname?: string
  content?: string
  createdAt: string
  hasImages: boolean
  hasLinks: boolean
  hasVote: boolean
  id: number
  mustRead: boolean
  shouldSendNotification?: boolean
  targetInfo?: NoticeTargetInfo | null
  title: string
  viewCount: number
}

export type PageResponseGetNoticeSummaryResponse = {
  content: GetNoticeSummaryResponse[]
  hasNext: boolean
  hasPrevious: boolean
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type NoticeImageInfo = {
  displayOrder: number
  fileId: string
  id: number
  url: string
}

export type NoticeLinkInfo = {
  displayOrder: number
  id: number
  url: string
}

export type VoteOptionSelectedMemberInfo = {
  challengerId?: number
  chapterName?: string | null
  memberId?: number
  name?: string | null
  nickname?: string | null
  part?: NoticePart | null
  schoolName?: string | null
}

export type VoteOptionInfo = {
  content: string
  optionId: number
  selectedMemberIds?: number[]
  selectedMembers?: VoteOptionSelectedMemberInfo[]
  voteCount: number
  voteRate: number
}

export type NoticeVoteInfo = {
  allowMultipleChoice: boolean
  endsAtExclusive: string
  isAnonymous: boolean
  mySelectedOptionIds?: number[]
  options: VoteOptionInfo[]
  startsAt: string
  status: "NOT_STARTED" | "OPEN" | "CLOSED"
  title: string
  totalParticipants: number
  voteId: number
}

export type GetNoticeDetailResponse = {
  author?: NoticeAuthorInfo | null
  authorChallengerId?: number
  authorMemberId?: number
  content: string
  createdAt: string
  hasVote?: boolean
  id: number
  images: NoticeImageInfo[]
  links: NoticeLinkInfo[]
  mustRead: boolean
  shouldNotify?: boolean
  targetInfo?: NoticeTargetInfo | null
  title: string
  updatedAt: string
  viewCount: number
  vote?: NoticeVoteInfo | null
}

export type GetNoticeStaticsResponse = {
  readCount: number
  readRate: number
  totalCount: number
  unreadCount: number
}

export type NoticeReadStatusFilter = "READ" | "UNREAD"

export type NoticeReadOrganizationFilter = "CHAPTER" | "SCHOOL" | "ALL"

export type GetNoticeReadStatusResponse = {
  challengerId: number
  chapterId?: number
  chapterName?: string
  name: string
  part?: NoticePart
  profileImageUrl?: string
  schoolId?: number
  schoolName?: string
}

export type CursorResponseGetNoticeReadStatusResponse = {
  content: GetNoticeReadStatusResponse[]
  hasNext: boolean
  nextCursor?: number | null
}

export type ListNoticesParams = {
  gisuId: number
  noticeTab: NoticeTab
  chapterId?: number
  schoolId?: number
  part?: NoticePart
  page?: number
  size?: number
  sort?: string[]
}

export type SearchNoticesParams = ListNoticesParams & {
  keyword: string
}

export type GetNoticeReadStatusParams = {
  noticeId: number
  status: NoticeReadStatusFilter
  filterType: NoticeReadOrganizationFilter
  cursorId?: number | null
  organizationIds?: number[]
}

/** NOTICE-203 — 공지 수정 요청 본문 */
export type UpdateNoticeRequest = {
  title: string
  content: string
  mustRead?: boolean
}

/** NOTICE-201 — 공지 등록 요청 본문 */
export type CreateNoticeRequest = {
  title: string
  content: string
  mustRead?: boolean
  shouldNotify: boolean
  targetInfo: NoticeTargetInfo
}

/** NOTICE-201 */
export type CreateNoticeResponse = {
  noticeId: number
}

/** NOTICE-105 */
export type ReplaceNoticeLinksRequest = {
  links: string[]
}

/** NOTICE-104 */
export type ReplaceNoticeImagesRequest = {
  imageIds: string[]
}

/** NOTICE-101 */
export type AddNoticeImagesRequest = {
  imageIds: string[]
}

export type AddNoticeImagesResponse = {
  imageIds: number[]
}

/** NOTICE-103 — 공지 투표 추가 */
export type AddNoticeVoteRequest = {
  allowMultipleChoice: boolean
  endsAtExclusive: string
  isAnonymous: boolean
  options: string[]
  startsAt: string
  title: string
}

export type AddNoticeVoteResponse = {
  noticeVoteId: number
  voteId: number
}

/**기명 투표 선택지별 참여자 */
export type NoticeVoteParticipantInfo = {
  memberId: number
  name?: string | null
  nickname?: string | null
  organizationName?: string | null
  profileImageUrl?: string | null
}

export type NoticeVoteParticipantsOption = {
  content: string
  optionId: number
  participants: NoticeVoteParticipantInfo[]
}

export type GetNoticeVoteParticipantsResponse = {
  options: NoticeVoteParticipantsOption[]
}
