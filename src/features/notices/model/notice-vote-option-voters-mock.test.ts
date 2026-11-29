import { describe, expect, it } from "vitest"

import {
  NOTICE_VOTE_OPTION_VOTERS_MOCK,
  resolveNoticeVoteOptionVotersForDisplay,
} from "./notice-vote-option-voters-mock"

describe("resolveNoticeVoteOptionVotersForDisplay", () => {
  it("returns API voters when present", () => {
    const fromApi = [{ id: "1", displayName: "A / B", orgMeta: "지부" }]
    expect(resolveNoticeVoteOptionVotersForDisplay(fromApi)).toEqual(fromApi)
  })

  it("falls back to 10 mock voters until API is wired", () => {
    expect(resolveNoticeVoteOptionVotersForDisplay(undefined)).toHaveLength(10)
    expect(resolveNoticeVoteOptionVotersForDisplay([])).toEqual(
      NOTICE_VOTE_OPTION_VOTERS_MOCK,
    )
  })
})
