import type { NoticeCreateFormState } from "./notice-create-form"

export type NoticeCreateChallengerOrgLockContext = {
  chapterPresidentChallengerActive: boolean
  schoolExecutiveLocked: boolean
}

export type NoticeCreateChallengerOrgUiOptions = {
  /** 슈퍼어드민·HQ_LEAD·HQ_ADMIN 특정 기수 시 지부·학교 선택 */
  unrestrictedChallengerOrg: boolean
}

/** 챌린저 공지 — 전체 기수는 UMC만 / 그 외 역할 기본 UMC (확대 권한·특정 기수 제외) */
export function isNoticeCreateChallengerUmcOnlyOrg(
  form: Pick<
    NoticeCreateFormState,
    "challengerEnabled" | "staffEnabled" | "gisuMode"
  >,
  locks: NoticeCreateChallengerOrgLockContext,
  options?: NoticeCreateChallengerOrgUiOptions,
): boolean {
  if (!form.challengerEnabled || form.staffEnabled) {
    return false
  }

  if (locks.chapterPresidentChallengerActive || locks.schoolExecutiveLocked) {
    return false
  }

  if (form.gisuMode === "all") {
    return true
  }

  if (options?.unrestrictedChallengerOrg && form.gisuMode === "specific") {
    return false
  }

  return true
}

export function canNoticeCreateUseChallengerChapterOrg(
  form: Pick<NoticeCreateFormState, "challengerEnabled">,
  locks: NoticeCreateChallengerOrgLockContext,
): boolean {
  return form.challengerEnabled && locks.chapterPresidentChallengerActive
}

export function canNoticeCreateUseChallengerSchoolOrg(
  form: Pick<NoticeCreateFormState, "challengerEnabled">,
  locks: NoticeCreateChallengerOrgLockContext,
): boolean {
  return form.challengerEnabled && locks.schoolExecutiveLocked
}

/** 챌린저 — 지부 Select·조직 칩 (지부장 잠금 또는 슈퍼어드민·HQ 특정 기수) */
export function canNoticeCreateShowChallengerChapterOrg(
  form: Pick<
    NoticeCreateFormState,
    "challengerEnabled" | "staffEnabled" | "gisuMode"
  >,
  locks: NoticeCreateChallengerOrgLockContext,
  options: NoticeCreateChallengerOrgUiOptions,
): boolean {
  if (!form.challengerEnabled || form.staffEnabled) {
    return false
  }

  if (locks.chapterPresidentChallengerActive) {
    return true
  }

  return options.unrestrictedChallengerOrg && form.gisuMode === "specific"
}

/** 챌린저 — 학교 Select·조직 칩 (학교 잠금 또는 슈퍼어드민 특정 기수) */
export function canNoticeCreateShowChallengerSchoolOrg(
  form: Pick<
    NoticeCreateFormState,
    "challengerEnabled" | "staffEnabled" | "gisuMode"
  >,
  locks: NoticeCreateChallengerOrgLockContext,
  options: NoticeCreateChallengerOrgUiOptions,
): boolean {
  if (!form.challengerEnabled || form.staffEnabled) {
    return false
  }

  if (locks.schoolExecutiveLocked) {
    return true
  }

  return options.unrestrictedChallengerOrg && form.gisuMode === "specific"
}

/** 특정 기수에서 파트 선택 (HQ 확대: 기수 무관 / 그 외 활성 기수만) */
export function canNoticeCreateUseChallengerPartSelection(
  form: Pick<
    NoticeCreateFormState,
    "challengerEnabled" | "gisuMode" | "targetGisuId"
  >,
  sessionGisuId: number | null | undefined,
  options?: { centralHqChallengerExpanded?: boolean },
): boolean {
  if (!form.challengerEnabled || form.gisuMode !== "specific") {
    return false
  }

  if (form.targetGisuId == null) {
    return false
  }

  if (options?.centralHqChallengerExpanded) {
    return true
  }

  if (sessionGisuId == null) {
    return false
  }

  return form.targetGisuId === sessionGisuId
}

export function applyNoticeCreateChallengerUmcOnlyOrgPatch(
  form: NoticeCreateFormState,
  locks: NoticeCreateChallengerOrgLockContext,
  options?: NoticeCreateChallengerOrgUiOptions,
): Partial<NoticeCreateFormState> {
  if (!isNoticeCreateChallengerUmcOnlyOrg(form, locks, options)) {
    return {}
  }

  if (
    form.orgMode === "umc" &&
    form.chapterId == null &&
    form.schoolId == null
  ) {
    return {}
  }

  return {
    chapterId: null,
    orgMode: "umc",
    schoolId: null,
  }
}
