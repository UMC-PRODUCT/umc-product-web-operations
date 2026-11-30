import type { NoticePart, NoticeTab } from "../api/notice-api.types"

export type NoticeCreateStaffScope = Extract<
  NoticeTab,
  "ALL_STAFF" | "CENTRAL_MEMBER" | "SCHOOL_CORE" | "SCHOOL_PART_LEADER"
>

export type NoticeCreateGisuMode = "all" | "specific"
export type NoticeCreateOrgMode = "umc" | "chapter" | "school"

export type NoticeCreateExistingImage = {
  fileId: string
  src: string
}

export type NoticeCreateFormState = {
  challengerEnabled: boolean
  staffEnabled: boolean
  staffScope: NoticeCreateStaffScope
  /** 공지 종류 미선택 시 null — 대상 미선택 상태 */
  gisuMode: NoticeCreateGisuMode | null
  targetGisuId: number | null
  /** 공지 종류 미선택 시 null — 대상 미선택 상태 */
  orgMode: NoticeCreateOrgMode | null
  chapterId: number | null
  schoolId: number | null
  parts: NoticePart[]
  title: string
  content: string
  linkDraft: string
  links: string[]
  /** 수정 화면: 서버에 이미 등록된 이미지 */
  existingImages: NoticeCreateExistingImage[]
  imageFiles: File[]
  mustRead: boolean
  sendNotification: boolean
}

export const NOTICE_CREATE_TITLE_MAX_LENGTH = 255
export const NOTICE_CREATE_CONTENT_MAX_LENGTH = 3000

export const INITIAL_NOTICE_CREATE_FORM: NoticeCreateFormState = {
  challengerEnabled: false,
  staffEnabled: false,
  staffScope: "ALL_STAFF",
  gisuMode: null,
  targetGisuId: null,
  orgMode: null,
  chapterId: null,
  schoolId: null,
  parts: [],
  title: "",
  content: "",
  linkDraft: "",
  links: [],
  existingImages: [],
  imageFiles: [],
  mustRead: false,
  sendNotification: false,
}

/** 공지 종류(챌린저/운영진)가 하나도 선택되지 않은 상태 */
export function isNoticeCreateAudienceUnset(
  form: Pick<NoticeCreateFormState, "challengerEnabled" | "staffEnabled">,
): boolean {
  return !form.challengerEnabled && !form.staffEnabled
}

/** 공지 종류 미선택 시 대상 선택을 실제로 비운다 */
export function clearNoticeCreateTargetSelection(
  form: NoticeCreateFormState,
): NoticeCreateFormState {
  if (
    form.gisuMode == null &&
    form.orgMode == null &&
    form.targetGisuId == null &&
    form.chapterId == null &&
    form.schoolId == null &&
    form.parts.length === 0
  ) {
    return form
  }

  return {
    ...form,
    gisuMode: null,
    targetGisuId: null,
    orgMode: null,
    chapterId: null,
    schoolId: null,
    parts: [],
  }
}

/** 공지 종류를 켠 뒤 대상이 비어 있으면 쓰는 기본값 */
export function defaultNoticeCreateTargetSelection(): Pick<
  NoticeCreateFormState,
  "gisuMode" | "orgMode" | "targetGisuId" | "chapterId" | "schoolId" | "parts"
> {
  return {
    gisuMode: "all",
    orgMode: "umc",
    targetGisuId: null,
    chapterId: null,
    schoolId: null,
    parts: [],
  }
}

export const NOTICE_CREATE_STAFF_SCOPE_OPTIONS: {
  value: NoticeCreateStaffScope
  label: string
}[] = [
  { value: "ALL_STAFF", label: "모든 운영진" },
  { value: "CENTRAL_MEMBER", label: "중앙 운영진" },
  { value: "SCHOOL_CORE", label: "회장단" },
  { value: "SCHOOL_PART_LEADER", label: "학교 운영진" },
]
