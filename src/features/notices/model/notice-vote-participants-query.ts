import { queryOptions } from "@tanstack/react-query"

import { getNoticeVoteParticipants } from "../api/notices-vote.api"
import { mapNoticeVoteParticipantsResponse } from "./map-notice-vote-participants"
import { getHttpStatus, isNoticeForbiddenError } from "./notice-api-error"
import { noticeKeys } from "./notice-keys"

export function noticeVoteParticipantsQueryOptions(noticeId: number) {
  return queryOptions({
    queryKey: noticeKeys.voteParticipants(noticeId),
    queryFn: async () => {
      try {
        const response = await getNoticeVoteParticipants(noticeId)
        return mapNoticeVoteParticipantsResponse(response)
      } catch (error) {
        if (isNoticeForbiddenError(error) || getHttpStatus(error) === 404) {
          return {}
        }
        throw error
      }
    },
  })
}
