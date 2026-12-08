import { createContext, useContext, useEffect, type MutableRefObject } from 'react'

interface SettingsSaveContextValue {
  slot: HTMLElement | null
  setSlot: (element: HTMLElement | null) => void
  /** True while the open tab holds edits that were not saved. */
  dirtyRef: MutableRefObject<boolean>
}

export const SettingsSaveContext = createContext<SettingsSaveContextValue>({
  slot: null,
  setSlot: () => {},
  dirtyRef: { current: false },
})

/** A tab reports whether it holds unsaved edits: the page asks before switching tabs, the browser before closing. */
export function useUnsavedChanges(dirty: boolean) {
  const { dirtyRef } = useContext(SettingsSaveContext)

  useEffect(() => {
    dirtyRef.current = dirty

    if (!dirty) {
      return
    }

    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
    }

    window.addEventListener('beforeunload', warn)

    return () => {
      window.removeEventListener('beforeunload', warn)
      dirtyRef.current = false
    }
  }, [dirty, dirtyRef])
}

export function useHasUnsavedChanges(): () => boolean {
  const { dirtyRef } = useContext(SettingsSaveContext)

  return () => dirtyRef.current
}
