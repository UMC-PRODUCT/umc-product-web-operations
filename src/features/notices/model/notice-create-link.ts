export const NOTICE_CREATE_LINK_MAX = 5

export {
  getLinkDraftValidation as getNoticeCreateLinkDraftValidation,
  isLinkDraftUrl as isNoticeCreateLinkUrl,
  normalizeLinkUrl as normalizeNoticeCreateLinkUrl,
  LINK_DRAFT_INVALID_MESSAGE as NOTICE_CREATE_LINK_INVALID_MESSAGE,
} from "@/shared/lib/link-draft-validation"
