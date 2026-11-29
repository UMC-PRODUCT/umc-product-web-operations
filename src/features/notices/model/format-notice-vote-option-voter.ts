import { NOTICE_PART_LABELS } from "./notice-part-options"

import type { NoticePart } from "../api/notice-api.types"
import type { NoticeVoteOptionVoter } from "./notice-detail.types"

export function formatNoticeVoteOptionVoterDisplayName(input: {
  name?: string | null
  nickname?: string | null
}): string {
  const nickname = input.nickname?.trim() ?? ""
  const name = input.name?.trim() ?? ""
  if (nickname && name) {
    return `${nickname} / ${name}`
  }
  return nickname || name || "이름 미확인"
}

export function formatNoticeVoteOptionVoterOrgMeta(input: {
  chapterName?: string | null
  part?: NoticePart | null
  schoolName?: string | null
}): string {
  const partLabel =
    input.part != null ? (NOTICE_PART_LABELS[input.part] ?? input.part) : ""
  return [input.chapterName, input.schoolName, partLabel]
    .filter((value) => Boolean(value?.trim()))
    .join(" · ")
}

export function toNoticeVoteOptionVoter(
  member: {
    challengerId?: number
    memberId?: number
    name?: string | null
    nickname?: string | null
    chapterName?: string | null
    schoolName?: string | null
    part?: NoticePart | null
  },
  index: number,
): NoticeVoteOptionVoter {
  return {
    id: String(member.memberId ?? member.challengerId ?? index),
    displayName: formatNoticeVoteOptionVoterDisplayName(member),
    orgMeta: formatNoticeVoteOptionVoterOrgMeta(member),
  }
}
