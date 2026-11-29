import type { NoticeVoteOptionVoter } from "./notice-detail.types"

/** TODO(API): NOTICE-003 `selectedMembers` 연동 후 제거 */
export const NOTICE_VOTE_OPTION_VOTERS_MOCK: NoticeVoteOptionVoter[] = [
  {
    id: "mock-1",
    displayName: "닉네임 / 이름",
    orgMeta: "지부 · 대학교 · 파트",
  },
  {
    id: "mock-2",
    displayName: "햄프 / 김햄프",
    orgMeta: "서울 · 동양미래대 · Web",
  },
  {
    id: "mock-3",
    displayName: "코코 / 이코코",
    orgMeta: "부산 · 부경대 · Design",
  },
  {
    id: "mock-4",
    displayName: "민트 / 박민트",
    orgMeta: "인천 · 인하대 · Plan",
  },
  {
    id: "mock-5",
    displayName: "라떼 / 최라떼",
    orgMeta: "대구 · 경북대 · SpringBoot",
  },
  {
    id: "mock-6",
    displayName: "모카 / 정모카",
    orgMeta: "대전 · 충남대 · Android",
  },
  {
    id: "mock-7",
    displayName: "콜드 / 한콜드",
    orgMeta: "광주 · 전남대 · iOS",
  },
  {
    id: "mock-8",
    displayName: "스팀 / 오스팀",
    orgMeta: "대구 · 영남대 · Node.js",
  },
  {
    id: "mock-9",
    displayName: "우유 / 송우유",
    orgMeta: "서울 · 성신여대 · Mobile PE",
  },
  {
    id: "mock-10",
    displayName: "차 / 윤차",
    orgMeta: "서울 · 서울여대 · Web PE",
  },
]

export function resolveNoticeVoteOptionVotersForDisplay(
  voters: NoticeVoteOptionVoter[] | undefined,
): NoticeVoteOptionVoter[] {
  if (voters != null && voters.length > 0) {
    return voters
  }

  return NOTICE_VOTE_OPTION_VOTERS_MOCK
}
