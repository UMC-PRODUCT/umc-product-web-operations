import { useCallback, useEffect, useRef } from "react"

export type NoticeBodyFieldHistoryEntry = {
  selectionEnd: number
  selectionStart: number
  value: string
}

const MAX_UNDO_HISTORY = 50

function pushUndoEntry(
  stack: { current: NoticeBodyFieldHistoryEntry[] },
  entry: NoticeBodyFieldHistoryEntry,
) {
  const last = stack.current.at(-1)
  if (last && last.value === entry.value) {
    return
  }
  stack.current.push(entry)
  if (stack.current.length > MAX_UNDO_HISTORY) {
    stack.current.shift()
  }
}

function isUndoKey(event: React.KeyboardEvent | KeyboardEvent): boolean {
  const key = event.key.toLowerCase()
  if (key !== "z") {
    return false
  }
  return event.ctrlKey || event.metaKey
}

function isRedoKey(event: React.KeyboardEvent | KeyboardEvent): boolean {
  const key = event.key.toLowerCase()
  const mod = event.ctrlKey || event.metaKey
  if (!mod) {
    return false
  }
  if (key === "y" && event.ctrlKey) {
    return true
  }
  return key === "z" && event.shiftKey
}

type UseNoticeBodyFieldUndoOptions = {
  onAfterHistoryApply?: (entry: NoticeBodyFieldHistoryEntry) => void
  onChange: (value: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  value: string
}

export function useNoticeBodyFieldUndo({
  onAfterHistoryApply,
  onChange,
  textareaRef,
  value,
}: UseNoticeBodyFieldUndoOptions) {
  const undoStackRef = useRef<NoticeBodyFieldHistoryEntry[]>([])
  const redoStackRef = useRef<NoticeBodyFieldHistoryEntry[]>([])
  const isApplyingHistoryRef = useRef(false)
  const isInternalChangeRef = useRef(false)

  useEffect(() => {
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false
      return
    }
    undoStackRef.current = []
    redoStackRef.current = []
  }, [value])

  const captureCurrentEntry = useCallback((): NoticeBodyFieldHistoryEntry => {
    const textarea = textareaRef.current
    return {
      selectionEnd: textarea?.selectionEnd ?? value.length,
      selectionStart: textarea?.selectionStart ?? value.length,
      value,
    }
  }, [textareaRef, value])

  const applyHistoryEntry = useCallback(
    (entry: NoticeBodyFieldHistoryEntry) => {
      const textarea = textareaRef.current
      isApplyingHistoryRef.current = true
      isInternalChangeRef.current = true
      onChange(entry.value)

      requestAnimationFrame(() => {
        if (textarea) {
          textarea.focus()
          const start = Math.min(entry.selectionStart, entry.value.length)
          const end = Math.min(entry.selectionEnd, entry.value.length)
          textarea.setSelectionRange(start, end)
        }
        onAfterHistoryApply?.(entry)
        isApplyingHistoryRef.current = false
      })
    },
    [onAfterHistoryApply, onChange, textareaRef],
  )

  const recordBeforeChange = useCallback(() => {
    if (isApplyingHistoryRef.current) {
      return
    }
    pushUndoEntry(undoStackRef, captureCurrentEntry())
    redoStackRef.current = []
  }, [captureCurrentEntry])

  const commitChange = useCallback(
    (nextValue: string) => {
      if (isApplyingHistoryRef.current) {
        isInternalChangeRef.current = true
        onChange(nextValue)
        return
      }
      recordBeforeChange()
      isInternalChangeRef.current = true
      onChange(nextValue)
    },
    [onChange, recordBeforeChange],
  )

  const undo = useCallback(() => {
    const previous = undoStackRef.current.pop()
    if (!previous) {
      return false
    }
    pushUndoEntry(redoStackRef, captureCurrentEntry())
    applyHistoryEntry(previous)
    return true
  }, [applyHistoryEntry, captureCurrentEntry])

  const redo = useCallback(() => {
    const next = redoStackRef.current.pop()
    if (!next) {
      return false
    }
    pushUndoEntry(undoStackRef, captureCurrentEntry())
    applyHistoryEntry(next)
    return true
  }, [applyHistoryEntry, captureCurrentEntry])

  const onTextareaKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (isRedoKey(event)) {
        if (redo()) {
          event.preventDefault()
        }
        return
      }
      if (isUndoKey(event) && !event.shiftKey) {
        if (undo()) {
          event.preventDefault()
        }
      }
    },
    [redo, undo],
  )

  return {
    commitChange,
    onTextareaKeyDown,
  }
}
