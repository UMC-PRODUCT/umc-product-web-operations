import { describe, expect, it } from "vitest"

import {
  formatNoticeVoteOptionVoterDisplayName,
  formatNoticeVoteOptionVoterOrgMeta,
  toNoticeVoteOptionVoter,
} from "./format-notice-vote-option-voter"

describe("formatNoticeVoteOptionVoterDisplayName", () => {
  it("formats nickname and name", () => {
    expect(
      formatNoticeVoteOptionVoterDisplayName({
        nickname: "닉네임",
        name: "이름",
      }),
    ).toBe("닉네임 / 이름")
  })
})

describe("formatNoticeVoteOptionVoterOrgMeta", () => {
  it("joins chapter, school, and part", () => {
    expect(
      formatNoticeVoteOptionVoterOrgMeta({
        chapterName: "서울 지부",
        schoolName: "동양미래대",
        part: "WEB",
      }),
    ).toBe("서울 지부 · 동양미래대 · Web")
  })
})

describe("toNoticeVoteOptionVoter", () => {
  it("maps API member fields", () => {
    expect(
      toNoticeVoteOptionVoter(
        {
          memberId: 9,
          nickname: "A",
          name: "B",
          chapterName: "지부",
          schoolName: "학교",
          part: "DESIGN",
        },
        0,
      ),
    ).toEqual({
      id: "9",
      displayName: "A / B",
      orgMeta: "지부 · 학교 · Design",
    })
  })
})
