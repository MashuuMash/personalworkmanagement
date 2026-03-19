export default function ThemeToggleButton({ theme, setTheme }) {
  return (
    <button
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="
      absolute top-6 right-6
      px-4 py-2
      rounded-full
      bg-white dark:bg-gray-800
      text-gray-800 dark:text-gray-100
      shadow-md
      hover:scale-105
      transition-all duration-300
      z-50
      "
    >
      {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
    </button>
  )
}