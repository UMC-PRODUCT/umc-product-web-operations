import { describe, expect, it } from "vitest"

import {
  clearNoticeCreateTargetSelection,
  INITIAL_NOTICE_CREATE_FORM,
  isNoticeCreateAudienceUnset,
} from "./notice-create-form"

describe("isNoticeCreateAudienceUnset", () => {
  it("is true when neither challenger nor staff is selected", () => {
    expect(isNoticeCreateAudienceUnset(INITIAL_NOTICE_CREATE_FORM)).toBe(true)
    expect(
      isNoticeCreateAudienceUnset({
        challengerEnabled: false,
        staffEnabled: false,
      }),
    ).toBe(true)
  })

  it("is false when any audience is selected", () => {
    expect(
      isNoticeCreateAudienceUnset({
        challengerEnabled: true,
        staffEnabled: false,
      }),
    ).toBe(false)
    expect(
      isNoticeCreateAudienceUnset({
        challengerEnabled: false,
        staffEnabled: true,
      }),
    ).toBe(false)
  })
})

describe("clearNoticeCreateTargetSelection", () => {
  it("clears gisu/org selection and keeps audience flags", () => {
    expect(
      clearNoticeCreateTargetSelection({
        ...INITIAL_NOTICE_CREATE_FORM,
        challengerEnabled: false,
        gisuMode: "specific",
        orgMode: "school",
        schoolId: 3,
        parts: ["PLAN"],
      }),
    ).toMatchObject({
      challengerEnabled: false,
      gisuMode: null,
      orgMode: null,
      schoolId: null,
      parts: [],
    })
  })

  it("returns the same reference when already cleared", () => {
    expect(clearNoticeCreateTargetSelection(INITIAL_NOTICE_CREATE_FORM)).toBe(
      INITIAL_NOTICE_CREATE_FORM,
    )
  })
})
