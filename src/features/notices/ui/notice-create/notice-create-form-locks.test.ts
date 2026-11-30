import { describe, expect, it } from "vitest"

import { resolveNoticeCreateFormLocks } from "./notice-create-form-locks"

const baseInput = {
  centralAdminStaffChipRestricted: false,
  centralEducationTeamMember: false,
  centralOperatingTeamMember: false,
  centralUnrestrictedCreate: true,
  centralLeadStaffChipRestricted: false,
  chapterPresidentChallengerOnly: false,
  chapterPresidentCreateLock: null,
  mode: "create" as const,
  schoolExecutiveCreateLock: null,
  noticeCreateSuperAdmin: false,
  schoolStaffChallengerOnly: false,
  schoolStaffCreateLock: null,
}

describe("resolveNoticeCreateFormLocks targetControlsDisabled", () => {
  it("disables target controls when audience is unset", () => {
    expect(
      resolveNoticeCreateFormLocks({
        ...baseInput,
        form: {
          challengerEnabled: false,
          staffEnabled: false,
          staffScope: "ALL_STAFF",
        },
      }).targetControlsDisabled,
    ).toBe(true)
  })

  it("keeps target controls enabled when challenger is selected", () => {
    expect(
      resolveNoticeCreateFormLocks({
        ...baseInput,
        form: {
          challengerEnabled: true,
          staffEnabled: false,
          staffScope: "ALL_STAFF",
        },
      }).targetControlsDisabled,
    ).toBe(false)
  })

  it("keeps existing chapter-president locks when audience is forced on", () => {
    const locks = resolveNoticeCreateFormLocks({
      ...baseInput,
      chapterPresidentChallengerOnly: true,
      chapterPresidentCreateLock: { chapterId: 3, targetGisuId: 9 },
      form: {
        challengerEnabled: true,
        staffEnabled: false,
        staffScope: "ALL_STAFF",
      },
    })

    expect(locks.targetControlsDisabled).toBe(false)
    expect(locks.chapterPresidentChallengerActive).toBe(true)
    expect(locks.targetGisuLocked).toBe(true)
  })
})
