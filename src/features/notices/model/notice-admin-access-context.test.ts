import { describe, expect, it } from "vitest"

import {
  isNoticeSuperAdminContext,
  isTemporaryChapterSchoolExecutiveDual,
} from "./notice-admin-access-context"

describe("isNoticeSuperAdminContext", () => {
  it("is true when isSuperAdmin flag is set", () => {
    expect(
      isNoticeSuperAdminContext({
        isSuperAdmin: true,
        scope: "CENTRAL",
      }),
    ).toBe(true)
  })

  it("is true when scope is SUPER_ADMIN", () => {
    expect(
      isNoticeSuperAdminContext({
        isSuperAdmin: false,
        scope: "SUPER_ADMIN",
      }),
    ).toBe(true)
  })
})

describe("isTemporaryChapterSchoolExecutiveDual", () => {
  it("is true for chapter+school executive without central/super", () => {
    expect(
      isTemporaryChapterSchoolExecutiveDual({
        isSuperAdmin: false,
        roleTypes: ["CHAPTER_PRESIDENT", "SCHOOL_PRESIDENT"],
      }),
    ).toBe(true)
  })

  it("is false for chapter only or with central/super", () => {
    expect(
      isTemporaryChapterSchoolExecutiveDual({
        isSuperAdmin: false,
        roleTypes: ["CHAPTER_PRESIDENT"],
      }),
    ).toBe(false)
    expect(
      isTemporaryChapterSchoolExecutiveDual({
        isSuperAdmin: false,
        roleTypes: [
          "CHAPTER_PRESIDENT",
          "SCHOOL_PRESIDENT",
          "CENTRAL_OPERATING_TEAM_MEMBER",
        ],
      }),
    ).toBe(false)
    expect(
      isTemporaryChapterSchoolExecutiveDual({
        isSuperAdmin: true,
        roleTypes: ["CHAPTER_PRESIDENT", "SCHOOL_PRESIDENT"],
      }),
    ).toBe(false)
  })
})
