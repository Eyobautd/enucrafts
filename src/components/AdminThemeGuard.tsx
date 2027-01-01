import { useLayoutEffect, type ReactNode } from 'react'

export function AdminThemeGuard({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const saved = localStorage.getItem('enu-theme') || 'light'
    document.documentElement.classList.remove('dark')
    return () => {
      document.documentElement.classList.toggle('dark', saved === 'dark')
    }
  }, [])
  return <>{children}</>
}
