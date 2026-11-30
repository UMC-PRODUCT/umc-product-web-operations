import { ScrollFog } from "@umc-product/react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { cn } from "@/shared/lib/cn"

import type { NoticeVoteOptionVoter } from "../model/notice-detail.types"

const MENU_SIZE = "md" as const
/** Figma 3000:25746 — 7행까지 고정, 8명부터 스크롤 */
const VOTERS_DROPDOWN_MAX_VISIBLE_ROWS = 7
const VOTERS_DROPDOWN_ROW_HEIGHT_PX = 44
const VOTERS_DROPDOWN_SCROLL_MAX_HEIGHT_PX =
  VOTERS_DROPDOWN_MAX_VISIBLE_ROWS * VOTERS_DROPDOWN_ROW_HEIGHT_PX
/** Figma 2991:29332 — Count+Expand 그룹 하단과 Dropdown_List 상단 정렬(간격 0) */
const VOTERS_DROPDOWN_OFFSET_FROM_TRIGGER_PX = 0
/** Figma 3000:25746 — Dropdown_List 외곽(p-[2px] 포함) */
const VOTERS_DROPDOWN_WIDTH_PX = 326

type NoticeDetailVoteOptionVotersDropdownProps = {
  open: boolean
  voters: NoticeVoteOptionVoter[]
  optionLabel: string
}

/** Figma 3000:25748 — `.primitve/Meue Item/Text Only` */
function VoterDropdownRow({ voter }: { voter: NoticeVoteOptionVoter }) {
  return (
    <li
      aria-selected={false}
      className="flex min-h-11 w-full flex-col justify-center rounded-(--umc-radius-8) bg-white px-(--umc-spacing-padding-16) py-(--umc-spacing-padding-8)"
      role="option"
    >
      <p className="text-label-3-medium text-neutral-default-900 m-0 [word-break:break-word] whitespace-nowrap">
        <span>{voter.displayName}</span>{" "}
        <span className="text-neutral-weak-500">{voter.orgMeta}</span>
      </p>
    </li>
  )
}

export function NoticeDetailVoteOptionVotersDropdown({
  open,
  optionLabel,
  voters,
}: NoticeDetailVoteOptionVotersDropdownProps) {
  const listScrollRef = useRef<HTMLUListElement>(null)
  const [showBottomListScrollFog, setShowBottomListScrollFog] = useState(false)
  const shouldScrollList = voters.length > VOTERS_DROPDOWN_MAX_VISIBLE_ROWS

  const updateListScrollFog = useCallback(() => {
    const element = listScrollRef.current
    if (element == null || !shouldScrollList) {
      setShowBottomListScrollFog(false)
      return
    }
    const hasOverflow = element.scrollHeight - element.clientHeight > 1
    const atBottom =
      element.scrollTop + element.clientHeight >= element.scrollHeight - 1
    setShowBottomListScrollFog(hasOverflow && !atBottom)
  }, [shouldScrollList])

  useLayoutEffect(() => {
    if (!open || voters.length === 0) {
      setShowBottomListScrollFog(false)
      return
    }
    updateListScrollFog()
    const rafId = requestAnimationFrame(updateListScrollFog)
    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [voters, open, updateListScrollFog])

  useEffect(() => {
    if (!open || !shouldScrollList) {
      return
    }
    const element = listScrollRef.current
    if (element == null) {
      return
    }

    const observer = new ResizeObserver(() => {
      updateListScrollFog()
    })
    observer.observe(element)
    element.addEventListener("scroll", updateListScrollFog, { passive: true })

    return () => {
      observer.disconnect()
      element.removeEventListener("scroll", updateListScrollFog)
    }
  }, [open, shouldScrollList, voters.length, updateListScrollFog])

  if (!open) {
    return null
  }

  return (
    <div
      className={cn(
        "notice-detail-vote-option-voters-dropdown",
        "umc-dropdown-list umc-menu absolute left-0 z-(--umc-z-dropdown) w-[326px] rounded-(--umc-radius-10) bg-white p-[2px] shadow-(--umc-shadow-drop-neutral-1)",
      )}
      style={{
        top: `calc(100% + ${VOTERS_DROPDOWN_OFFSET_FROM_TRIGGER_PX}px)`,
        width: VOTERS_DROPDOWN_WIDTH_PX,
      }}
      data-size={MENU_SIZE}
      role="listbox"
      aria-label={`${optionLabel} 투표자 목록`}
    >
      <div className="relative overflow-hidden rounded-(--umc-radius-8)">
        <ul
          ref={listScrollRef}
          className={cn(
            "m-0 flex list-none flex-col gap-[2px] p-0",
            shouldScrollList && "overflow-y-auto",
            shouldScrollList &&
              "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
          )}
          style={
            shouldScrollList
              ? { maxHeight: VOTERS_DROPDOWN_SCROLL_MAX_HEIGHT_PX }
              : undefined
          }
        >
          {voters.map((voter) => (
            <VoterDropdownRow key={voter.id} voter={voter} />
          ))}
        </ul>
        {showBottomListScrollFog ? (
          <ScrollFog
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[74px]"
            side="bottom"
          />
        ) : null}
      </div>
    </div>
  )
}
