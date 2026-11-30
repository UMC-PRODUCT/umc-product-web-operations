import { describe, expect, it } from "vitest"

import { mapNoticeVoteParticipantsResponse } from "./map-notice-vote-participants"

describe("mapNoticeVoteParticipantsResponse", () => {
  it("maps participants to voters keyed by optionId", () => {
    const mapped = mapNoticeVoteParticipantsResponse({
      options: [
        {
          optionId: 10,
          content: "토요일 오전",
          participants: [
            {
              memberId: 1,
              name: "이름",
              nickname: "닉네임",
              organizationName: "서울 지부",
              profileImageUrl: "https://img/1",
            },
          ],
        },
        {
          optionId: 11,
          content: "일요일",
          participants: [],
        },
      ],
    })

    expect(mapped["10"]).toEqual([
      {
        id: "1",
        displayName: "닉네임 / 이름",
        orgMeta: "서울 지부",
      },
    ])
    expect(mapped["11"]).toEqual([])
  })
})
