import { useContext, useEffect } from 'react'
import { AppBarTitleContext } from './appBarSlot'

/** Shows `title` in the app bar while the page is mounted, in place of the name of the side menu section. */
export function useAppBarTitle(title: string) {
  const setTitle = useContext(AppBarTitleContext)

  useEffect(() => {
    setTitle(title)

    return () => setTitle(undefined)
  }, [title, setTitle])
}
