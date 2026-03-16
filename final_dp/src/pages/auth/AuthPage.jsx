import { useState, useEffect } from 'react'
import AuthContainer from '../components/modules/auth/AuthContainer'
import ThemeToggleButton from '../components/modules/auth/ThemeToggleButton'

export default function AuthPage() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    const root = window.document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  return (
    <div className="min-h-screen flex items-center justify-center 
                    bg-gray-100 dark:bg-gray-900 
                    transition-colors duration-300 p-4">

      <ThemeToggleButton theme={theme} setTheme={setTheme} />

      <AuthContainer />
    </div>
  )
}