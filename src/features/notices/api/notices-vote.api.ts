import { api } from "@/shared/api/client"
import { hasResponseBody } from "@/shared/api/has-response-body"
import { unwrapApiResult } from "@/shared/api/unwrap-api-result"

import type { GetNoticeVoteParticipantsResponse } from "./notice-api.types"

export type SubmitNoticeVoteResponseRequest = {
  optionIds: number[]
}

export async function submitNoticeVoteResponse(
  noticeId: number,
  body: SubmitNoticeVoteResponseRequest,
): Promise<void> {
  const { data } = await api.post<unknown>(
    `/v1/notices/${noticeId}/votes/responses`,
    body,
  )
  if (hasResponseBody(data)) {
    unwrapApiResult<null>(data)
  }
}

/** NOTICE-VOTE: 기존 응답 수정·취소(빈 `optionIds`) */
export async function updateNoticeVoteResponse(
  noticeId: number,
  body: SubmitNoticeVoteResponseRequest,
): Promise<void> {
  const { data } = await api.put<unknown>(
    `/v1/notices/${noticeId}/votes/responses`,
    body,
  )
  if (hasResponseBody(data)) {
    unwrapApiResult<null>(data)
  }
}

/** GET /v1/notices/{noticeId}/vote/participants */
export async function getNoticeVoteParticipants(
  noticeId: number,
  optionId?: number,
): Promise<GetNoticeVoteParticipantsResponse> {
  const { data } = await api.get<unknown>(
    `/v1/notices/${noticeId}/vote/participants`,
    {
      params: optionId != null ? { optionId } : undefined,
    },
  )
  return unwrapApiResult<GetNoticeVoteParticipantsResponse>(data)
}
