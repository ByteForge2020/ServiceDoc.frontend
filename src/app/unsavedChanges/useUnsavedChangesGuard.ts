import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'
import { useConfirmDiscard } from './useConfirmDiscard'

function useWarnOnPageUnload(dirty: boolean) {
  useEffect(() => {
    if (!dirty) {
      return
    }

    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
    }

    window.addEventListener('beforeunload', warn)

    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
}

/**
 * For a form page: asks before the page with unsaved edits is left (side menu, back button, links and the browser's back all
 * go through the confirmation dialog); closing or reloading the tab gets the browser's own warning.
 *
 * Returns `allowLeaving`: call it right before navigating away after a successful save, since the form still differs from what
 * it was filled with at that moment and would otherwise ask about edits that were just saved.
 */
export function useUnsavedChangesGuard(dirty: boolean, language?: string) {
  const confirmDiscard = useConfirmDiscard(language)
  const allowedRef = useRef(false)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !allowedRef.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return
    }

    void confirmDiscard().then((leave) => (leave ? blocker.proceed() : blocker.reset()))
    // Only a new block should open the dialog: `blocker` is a new object on every render, and `confirmDiscard` changes identity too.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocker.state])

  useWarnOnPageUnload(dirty)

  return {
    allowLeaving: () => {
      allowedRef.current = true
    },
  }
}

/**
 * For a modal: returns the function to use for every way the user closes it (Cancel, the cross, Esc, a click beside it).
 * With unsaved edits it asks first; a close after a successful save should call the plain `onClose` instead.
 */
export function useConfirmedClose(dirty: boolean, onClose: () => void) {
  const confirmDiscard = useConfirmDiscard()

  useWarnOnPageUnload(dirty)

  return async function requestClose() {
    if (dirty && !(await confirmDiscard())) {
      return
    }

    onClose()
  }
}
