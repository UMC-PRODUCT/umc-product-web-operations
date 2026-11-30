/** 라우트에서 주입하는 운영진 세션( auth 슬라이스 import 없이 FSD 경계 유지 ) */
export type NoticeAdminScope =
  "SUPER_ADMIN" | "CENTRAL" | "CHAPTER" | "SCHOOL" | "SCHOOL_PART" | null

export type NoticeAdminAccessContext = {
  isSuperAdmin: boolean
  scope: NoticeAdminScope
  roleTypes: readonly string[]
  schoolId: number | null
  schoolName?: string | null
}

const CENTRAL_ROLES = new Set([
  "CENTRAL_PRESIDENT",
  "CENTRAL_VICE_PRESIDENT",
  "CENTRAL_OPERATING_TEAM_MEMBER",
  "CENTRAL_EDUCATION_TEAM_MEMBER",
])

const SCHOOL_EXECUTIVE_ROLES = new Set([
  "SCHOOL_PRESIDENT",
  "SCHOOL_VICE_PRESIDENT",
])

/** 슈퍼어드민 — 역할·조직 잠금·HQ 작성 제한 없음 */
export function isNoticeSuperAdminContext(
  session: Pick<NoticeAdminAccessContext, "isSuperAdmin" | "scope">,
): boolean {
  return session.isSuperAdmin || session.scope === "SUPER_ADMIN"
}

/**
 * 임시(#83): 지부장+학교 회장단 겸직.
 * 공지 작성 대상(본교) 한정에만 사용. 목록·상벌점·탈부 등에는 적용하지 않는다.
 * 정식 역할 전환(#65) 전까지 유지.
 */
export function isTemporaryChapterSchoolExecutiveDual(
  session: Pick<NoticeAdminAccessContext, "isSuperAdmin" | "roleTypes">,
): boolean {
  if (isNoticeSuperAdminContext(session)) {
    return false
  }
  if (session.roleTypes.some((role) => CENTRAL_ROLES.has(role))) {
    return false
  }

  return (
    session.roleTypes.includes("CHAPTER_PRESIDENT") &&
    session.roleTypes.some((role) => SCHOOL_EXECUTIVE_ROLES.has(role))
  )
}
