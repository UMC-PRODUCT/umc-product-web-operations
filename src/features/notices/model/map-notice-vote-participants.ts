import { formatNoticeVoteOptionVoterDisplayName } from "./format-notice-vote-option-voter"

import type { GetNoticeVoteParticipantsResponse } from "../api/notice-api.types"
import type { NoticeVoteOptionVoter } from "./notice-detail.types"

export type NoticeVoteParticipantsByOptionId = Record<
  string,
  NoticeVoteOptionVoter[]
>

export function mapNoticeVoteParticipantsResponse(
  response: GetNoticeVoteParticipantsResponse,
): NoticeVoteParticipantsByOptionId {
  const byOptionId: NoticeVoteParticipantsByOptionId = {}

  for (const option of response.options ?? []) {
    byOptionId[String(option.optionId)] = (option.participants ?? []).map(
      (participant, index) => ({
        id: String(participant.memberId ?? index),
        displayName: formatNoticeVoteOptionVoterDisplayName(participant),
        orgMeta: participant.organizationName?.trim() ?? "",
      }),
    )
  }

  return byOptionId
}
