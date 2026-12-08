import { useTranslation } from 'react-i18next'
import { useConfirm } from '../confirm/useConfirm'

/**
 * Resolves true when the user agrees to lose the unsaved edits. `language` pins the dialog's language for a screen that is not
 * translated (the admin panel is in English) instead of following the app's.
 */
export function useConfirmDiscard(language?: string): () => Promise<boolean> {
  const { t } = useTranslation()
  const confirm = useConfirm()

  return () =>
    confirm({
      title: t('unsavedChanges.title', { lng: language }),
      message: t('unsavedChanges.message', { lng: language }),
      confirmLabel: t('unsavedChanges.leave', { lng: language }),
      cancelLabel: t('unsavedChanges.stay', { lng: language }),
      destructive: true,
    })
}
