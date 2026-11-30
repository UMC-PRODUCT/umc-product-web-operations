import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import {
  Button,
  Checkbox,
  Dialog,
  Divider,
  ProgressBar,
  Tag,
  useToast,
} from "@umc-product/react"
import { useEffect, useMemo, useRef, useState } from "react"

import { getServerErrorMessage } from "@/shared/api/server-error"

import { closeNoticeVoteByNoticeId } from "../model/close-notice-vote"
import { noticeKeys } from "../model/notice-keys"
import {
  applyPollVote,
  getInitialViewerSelection,
  getLeadingOptionIds,
  getVoteOptionProgressPercent,
  shouldCancelNoticeVoteOnLeave,
} from "../model/notice-poll-vote"
import { noticeVoteParticipantsQueryOptions } from "../model/notice-vote-participants-query"
import {
  cancelNoticeVoteResponse,
  saveNoticeVoteResponse,
} from "../model/submit-notice-vote"
import NoticeVoteOptionExpandIcon from "./assets/notice-vote-option-expand-icon.svg?react"
import { NoticeDetailVoteOptionVotersDropdown } from "./notice-detail-vote-option-voters-dropdown"
import {
  captureNoticeDialogFocus,
  restoreNoticeDialogFocus,
} from "./notice-dialog-focus"
import { showNoticeErrorToast } from "./show-notice-error-toast"

import type {
  NoticePoll,
  NoticePollOption,
  NoticeVoteOptionVoter,
} from "../model/notice-detail.types"

type NoticeDetailVoteCardProps = {
  canManagePoll?: boolean
  /** 작성 화면 미리보기 — API 호출 없이 카드 UI만 동작 */
  interaction?: "default" | "preview"
  /** Figma 1221:13714 — 폼에 첨부된 투표 카드(결과만, 액션 숨김) */
  layout?: "default" | "attached"
  noticeId: string
  poll: NoticePoll
}

function formatVoteCount(count: number) {
  return `${Number(count)}명`
}

function isMultipleChoicePoll(poll: NoticePoll) {
  return poll.settingsLabel.includes("복수선택")
}

type VoteOptionInputRowProps = {
  checked: boolean
  label: string
  onCheckedChange: (checked: boolean) => void
}

function VoteOptionInputRow({
  checked,
  label,
  onCheckedChange,
}: VoteOptionInputRowProps) {
  return (
    <Checkbox
      checked={checked}
      color={checked ? "brand" : "neutral"}
      labelPlacement="end"
      onCheckedChange={onCheckedChange}
      size="md"
    >
      <span className="text-label-4-medium text-neutral-default-900">
        {label}
      </span>
    </Checkbox>
  )
}

type VoteOptionVoteCountProps = {
  isNamedVote: boolean
  isVotersOpen: boolean
  onVotersOpenChange: (open: boolean) => void
  optionLabel: string
  voteCount: number
  voters?: NoticeVoteOptionVoter[]
}

function VoteOptionVoteCount({
  isNamedVote,
  isVotersOpen,
  onVotersOpenChange,
  optionLabel,
  voteCount,
  voters,
}: VoteOptionVoteCountProps) {
  const anchorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isVotersOpen) {
      return
    }

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target
      if (!(target instanceof Node)) {
        return
      }
      if (anchorRef.current?.contains(target)) {
        return
      }
      onVotersOpenChange(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onVotersOpenChange(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("touchstart", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("touchstart", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isVotersOpen, onVotersOpenChange])

  if (!isNamedVote || voteCount < 1) {
    return (
      <span className="text-caption-1-regular text-placeholder shrink-0">
        {formatVoteCount(voteCount)}
      </span>
    )
  }

  return (
    <div
      className="relative inline-flex shrink-0 items-start gap-(--umc-spacing-gap-2)"
      ref={anchorRef}
    >
      <span className="text-caption-1-regular text-placeholder">
        {formatVoteCount(voteCount)}
      </span>
      <button
        aria-expanded={isVotersOpen}
        aria-haspopup="listbox"
        aria-label={`${optionLabel} 투표자 보기`}
        className={[
          "inline-flex h-5 w-[14.502px] shrink-0 items-center justify-center border-0 bg-transparent p-0",
          isVotersOpen ? "text-teal-grey-800" : "text-placeholder",
        ].join(" ")}
        onClick={() => {
          onVotersOpenChange(!isVotersOpen)
        }}
        type="button"
      >
        <NoticeVoteOptionExpandIcon aria-hidden className="size-full" />
      </button>
      <NoticeDetailVoteOptionVotersDropdown
        open={isVotersOpen}
        optionLabel={optionLabel}
        voters={voters ?? []}
      />
    </div>
  )
}

type VoteOptionResultRowProps = {
  anyViewerChoiceIsNonLeading: boolean
  isLeading: boolean
  isNamedVote: boolean
  isViewerChoice: boolean
  isVotersOpen: boolean
  onVotersOpenChange: (open: boolean) => void
  option: NoticePollOption
  progressPercent: number
  voters: NoticeVoteOptionVoter[]
}

function getResultCheckboxState(
  isLeading: boolean,
  isViewerChoice: boolean,
  anyViewerChoiceIsNonLeading: boolean,
): { color: "brand" | "neutral"; show: boolean } | null {
  if (isViewerChoice) {
    return { color: isLeading ? "brand" : "neutral", show: true }
  }

  if (isLeading && anyViewerChoiceIsNonLeading) {
    return { color: "brand", show: true }
  }

  return null
}

/**
 * Figma: 1위 아닌 내 선택 = DS `neutral` + `disabled` + checked
 * 1위(brand) = Figma에 disabled+brand 없음 → `brand` + checked, readOnly만
 */
function VoteResultCheckbox({ color }: { color: "brand" | "neutral" }) {
  const className = "pointer-events-none shrink-0"

  if (color === "neutral") {
    return (
      <Checkbox
        aria-hidden
        checked
        className={className}
        color="neutral"
        disabled
        size="md"
      />
    )
  }

  return (
    <Checkbox
      aria-hidden
      checked
      className={className}
      color="brand"
      readOnly
      size="md"
    />
  )
}

function VoteOptionResultRow({
  anyViewerChoiceIsNonLeading,
  isLeading,
  isNamedVote,
  isViewerChoice,
  isVotersOpen,
  onVotersOpenChange,
  option,
  progressPercent,
  voters,
}: VoteOptionResultRowProps) {
  const resultCheckbox = getResultCheckboxState(
    isLeading,
    isViewerChoice,
    anyViewerChoiceIsNonLeading,
  )

  return (
    <li className="flex w-full flex-col gap-(--umc-spacing-gap-6) overflow-visible">
      <div className="flex w-full items-center justify-between gap-(--umc-spacing-gap-8)">
        <div className="flex min-h-6 min-w-0 items-center gap-(--umc-spacing-gap-4)">
          {resultCheckbox ? (
            <VoteResultCheckbox color={resultCheckbox.color} />
          ) : null}
          <span className="text-label-4-medium text-neutral-default-900">
            {option.label}
          </span>
        </div>
        <VoteOptionVoteCount
          isNamedVote={isNamedVote}
          isVotersOpen={isVotersOpen}
          onVotersOpenChange={onVotersOpenChange}
          optionLabel={option.label}
          voteCount={option.voteCount}
          voters={voters}
        />
      </div>
      <ProgressBar
        aria-label={`${option.label} ${progressPercent}%`}
        color={isLeading ? "brand" : "neutral"}
        max={100}
        size="lg"
        value={progressPercent}
      />
    </li>
  )
}

export function NoticeDetailVoteCard({
  canManagePoll = false,
  interaction = "default",
  layout = "default",
  noticeId,
  poll,
}: NoticeDetailVoteCardProps) {
  const isPreview = interaction === "preview"
  const isAttached = layout === "attached"
  const toast = useToast()
  const queryClient = useQueryClient()
  const router = useRouter()
  const allowMultiple = isMultipleChoicePoll(poll)
  const initialSelection = useMemo(
    () => getInitialViewerSelection(poll.options),
    [poll.options],
  )

  const [status, setStatus] = useState(poll.status)
  const [options, setOptions] = useState(poll.options)
  const [participantCount, setParticipantCount] = useState(
    poll.participantCount,
  )
  const [viewerSelection, setViewerSelection] =
    useState<string[]>(initialSelection)
  const [hasEverVoted, setHasEverVoted] = useState(initialSelection.length > 0)
  const [isRevoting, setIsRevoting] = useState(false)
  const [draftSelection, setDraftSelection] =
    useState<string[]>(initialSelection)
  const [openVotersOptionId, setOpenVotersOptionId] = useState<string | null>(
    null,
  )
  const [endDialogOpen, setEndDialogOpen] = useState(false)
  const endDialogFocusStore = useRef<HTMLElement | null>(null)
  const [isEndingPoll, setIsEndingPoll] = useState(false)
  const submitVoteMutation = useMutation({
    mutationFn: saveNoticeVoteResponse,
  })
  const endPollMutation = useMutation({
    mutationFn: closeNoticeVoteByNoticeId,
  })

  const voteLeaveStateRef = useRef({
    draftSelection,
    hasEverVoted,
    isRevoting,
    noticeId,
    viewerSelection,
  })

  useEffect(() => {
    voteLeaveStateRef.current = {
      draftSelection,
      hasEverVoted,
      isRevoting,
      noticeId,
      viewerSelection,
    }
  })

  useEffect(() => {
    const nextSelection = getInitialViewerSelection(poll.options)
    setStatus(poll.status)
    setOptions(poll.options)
    setParticipantCount(poll.participantCount)
    setViewerSelection(nextSelection)
    setHasEverVoted(nextSelection.length > 0)
    setDraftSelection(nextSelection)
    setIsRevoting(false)
    setOpenVotersOptionId(null)
  }, [poll])

  useEffect(() => {
    if (isPreview) {
      return
    }
    return () => {
      const state = voteLeaveStateRef.current
      if (!shouldCancelNoticeVoteOnLeave(state)) {
        return
      }

      const parsedNoticeId = Number(state.noticeId)
      if (!Number.isFinite(parsedNoticeId)) {
        return
      }

      void cancelNoticeVoteResponse(parsedNoticeId)
    }
  }, [isPreview])

  const parsedNoticeId = Number(noticeId)
  const isClosed = status === "closed"
  const canVote =
    !isPreview && !isAttached && !isClosed && (!hasEverVoted || isRevoting)
  const isInputMode = canVote
  const showResults = isAttached || isClosed || (hasEverVoted && !isRevoting)
  const isNamedVote = !poll.isAnonymous
  const canLoadVoteParticipants =
    !isPreview &&
    isNamedVote &&
    showResults &&
    Number.isFinite(parsedNoticeId) &&
    parsedNoticeId > 0
  const voteParticipantsQuery = useQuery({
    ...noticeVoteParticipantsQueryOptions(parsedNoticeId),
    enabled: canLoadVoteParticipants,
  })
  const votersByOptionId = voteParticipantsQuery.data ?? {}
  const leadingOptionIds = useMemo(
    () => getLeadingOptionIds(options),
    [options],
  )
  const anyViewerChoiceIsNonLeading = useMemo(
    () => viewerSelection.some((optionId) => !leadingOptionIds.has(optionId)),
    [leadingOptionIds, viewerSelection],
  )

  const toggleDraftOption = (optionId: string, checked: boolean) => {
    setDraftSelection((previous) => {
      if (checked) {
        if (!allowMultiple) {
          return [optionId]
        }
        if (previous.includes(optionId)) {
          return previous
        }
        return [...previous, optionId]
      }
      return previous.filter((id) => id !== optionId)
    })
  }

  const handleSubmitVote = async () => {
    if (draftSelection.length === 0 || submitVoteMutation.isPending) {
      return
    }

    const parsedNoticeId = Number(noticeId)
    if (!isPreview && !Number.isFinite(parsedNoticeId)) {
      return
    }

    try {
      if (!isPreview) {
        await submitVoteMutation.mutateAsync({
          noticeId: parsedNoticeId,
          optionIds: draftSelection.map((optionId) => Number(optionId)),
          hasExistingResponse: hasEverVoted,
        })
      }

      const result = applyPollVote({
        isFirstVote: !hasEverVoted,
        newSelection: draftSelection,
        options,
        participantCount,
        previousSelection: viewerSelection,
      })

      setOptions(result.options)
      setParticipantCount(result.participantCount)
      setViewerSelection(result.viewerSelection)
      setHasEverVoted(true)
      setIsRevoting(false)

      if (!isPreview && Number.isFinite(parsedNoticeId)) {
        const detailKey = noticeKeys.detail(parsedNoticeId)
        await queryClient.invalidateQueries({ queryKey: detailKey })
        await queryClient.refetchQueries({ queryKey: detailKey })
        await router.invalidate({
          filter: (match) => match.routeId === "/_admin/notices/$noticeId",
        })
        if (isNamedVote) {
          void queryClient.invalidateQueries({
            queryKey: noticeKeys.voteParticipants(parsedNoticeId),
          })
        }
      }
    } catch (error) {
      showNoticeErrorToast(
        toast,
        getServerErrorMessage(error) ??
          "투표를 저장하지 못했어요. 잠시 후 다시 시도해주세요.",
      )
    }
  }

  const handleStartRevote = () => {
    setDraftSelection(viewerSelection)
    setIsRevoting(true)
  }

  const handleEndPoll = async () => {
    if (isEndingPoll || endPollMutation.isPending) {
      return
    }

    const parsedNoticeId = Number(noticeId)
    if (!Number.isFinite(parsedNoticeId)) {
      showNoticeErrorToast(
        toast,
        "공지 정보를 확인할 수 없어요. 잠시 후 다시 시도해주세요.",
      )
      return
    }

    setIsEndingPoll(true)
    try {
      await endPollMutation.mutateAsync(parsedNoticeId)

      const detailKey = noticeKeys.detail(parsedNoticeId)
      await queryClient.invalidateQueries({ queryKey: detailKey })
      await queryClient.refetchQueries({ queryKey: detailKey })
      await router.invalidate({
        filter: (match) => match.routeId === "/_admin/notices/$noticeId",
      })

      setIsRevoting(false)
      endDialogFocusStore.current = null
      setEndDialogOpen(false)
    } catch (error) {
      showNoticeErrorToast(
        toast,
        getServerErrorMessage(error) ??
          "투표를 종료하지 못했어요. 잠시 후 다시 시도해주세요.",
      )
    } finally {
      setIsEndingPoll(false)
    }
  }

  const canSubmitVote = draftSelection.length > 0
  const showVoteButton = isInputMode && canSubmitVote
  const showRevoteButton = !isClosed && hasEverVoted && !isRevoting
  const showEndPollButton =
    !isAttached && !isPreview && canManagePoll && !isClosed

  return (
    <>
      <article className="border-neutral-disabled flex w-[440px] max-w-full flex-col gap-(--umc-spacing-gap-20) rounded-(--umc-radius-8) border bg-white p-(--umc-spacing-padding-32)">
        <div className="flex w-full flex-col gap-(--umc-spacing-gap-10)">
          <div className="flex w-full items-center">
            {!isClosed ? (
              <Tag color="success" size="sm" variant="weak">
                진행중
              </Tag>
            ) : (
              <Tag color="neutral" size="sm" variant="weak">
                종료됨
              </Tag>
            )}
          </div>
          <div className="flex flex-col gap-(--umc-spacing-gap-4)">
            <h2 className="text-title-4-semibold text-neutral-default-900">
              {poll.title}
            </h2>
            <div className="flex items-start gap-(--umc-spacing-gap-12)">
              <p className="text-body-3-medium text-placeholder shrink-0">
                기한
              </p>
              <p className="text-body-3-regular text-neutral-default-900">
                {poll.periodLabel}
              </p>
            </div>
            <p className="text-body-3-medium text-placeholder">
              {poll.settingsLabel}
            </p>
          </div>
        </div>

        <Divider className="w-full [--umc-divider-color:var(--umc-color-border-neutral-disabled)] [--umc-divider-line-thickness:1px]" />

        {isInputMode ? (
          <ul className="flex w-full list-none flex-col gap-(--umc-spacing-gap-16) p-0">
            {options.map((option) => (
              <li key={option.id}>
                <VoteOptionInputRow
                  checked={draftSelection.includes(option.id)}
                  label={option.label}
                  onCheckedChange={(checked) => {
                    toggleDraftOption(option.id, checked)
                  }}
                />
              </li>
            ))}
          </ul>
        ) : null}

        {showResults ? (
          <ul className="flex w-full list-none flex-col gap-(--umc-spacing-gap-16) overflow-visible p-0">
            {options.map((option) => (
              <VoteOptionResultRow
                anyViewerChoiceIsNonLeading={anyViewerChoiceIsNonLeading}
                isLeading={leadingOptionIds.has(option.id)}
                isNamedVote={isNamedVote && showResults}
                isViewerChoice={viewerSelection.includes(option.id)}
                isVotersOpen={openVotersOptionId === option.id}
                key={option.id}
                onVotersOpenChange={(open) => {
                  setOpenVotersOptionId(open ? option.id : null)
                }}
                option={option}
                progressPercent={getVoteOptionProgressPercent(option, options)}
                voters={votersByOptionId[option.id] ?? []}
              />
            ))}
          </ul>
        ) : null}

        {!isAttached &&
        !isClosed &&
        (showVoteButton || showRevoteButton || showEndPollButton) ? (
          <div className="flex flex-wrap items-start gap-(--umc-spacing-gap-12)">
            {showVoteButton ? (
              <Button
                color="brand"
                disabled={submitVoteMutation.isPending}
                isLoading={submitVoteMutation.isPending}
                onClick={() => {
                  void handleSubmitVote()
                }}
                size="xs"
                type="button"
                variant="weak"
              >
                투표하기
              </Button>
            ) : null}
            {showRevoteButton ? (
              <Button
                color="white"
                onClick={handleStartRevote}
                size="xs"
                type="button"
                variant="fill"
                disabled={false}
                isLoading={false}
              >
                다시 투표하기
              </Button>
            ) : null}
            {showEndPollButton ? (
              <Button
                color="white"
                onClick={() => {
                  captureNoticeDialogFocus(endDialogFocusStore)
                  setEndDialogOpen(true)
                }}
                size="xs"
                type="button"
                variant="fill"
                disabled={false}
                isLoading={false}
              >
                투표 종료
              </Button>
            ) : null}
          </div>
        ) : null}

        <p className="text-caption-1-regular text-placeholder">
          {Number(participantCount)}명 참여
        </p>
      </article>

      <Dialog
        cancelLabel="취소"
        color="brand"
        confirmLabel="종료하기"
        description="지금까지 참여한 결과만 집계되어 종료돼요"
        onConfirm={() => {
          void handleEndPoll()
        }}
        onOpenChange={(open) => {
          if (isEndingPoll) {
            return
          }
          setEndDialogOpen(open)
          if (!open) {
            restoreNoticeDialogFocus(endDialogFocusStore)
          }
        }}
        open={endDialogOpen}
        title="투표를 종료할까요?"
      />
    </>
  )
}
