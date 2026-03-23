import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthContainer from '../../components/modules/auth/AuthContainer'
import ThemeToggleButton from '../../components/modules/auth/ThemeToggleButton'
import AlertContainer from '../../components/modules/auth/AlertContainer'

const alertConfig = {
  component: "Alert",
  position: { anchor: "top-right", margin: "16px" },
  responsive: {
    mobile: { width: "90%", fontSize: "14px", padding: "12px" },
    tablet: { width: "60%", fontSize: "15px", padding: "14px" },
    desktop: { width: "400px", fontSize: "16px", padding: "16px" },
  },
};

export default function AuthPage() {
  const [theme, setTheme] = useState('light')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [alerts, setAlerts] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const root = window.document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  const addAlert = (alert) => {
    const id = Date.now() + Math.random()
    setAlerts((prev) => [...prev, { ...alert, id }])
  }

  const removeAlert = (id) => setAlerts((prev) => prev.filter((a) => a.id !== id))
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/me", {
          credentials: "include",
        });

        if (res.ok) {
          navigate("/workspace");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      }
    };

    checkAuth();
  }, [navigate]);
  return (
    <div className="min-h-screen flex items-center justify-center 
                    bg-gray-100 dark:bg-gray-900 py-10
                    transition-colors duration-300 p-4">

      <ThemeToggleButton theme={theme} setTheme={setTheme} />
      <AlertContainer config={alertConfig} alerts={alerts} onClose={removeAlert} />
      <AuthContainer
        setMessage={setMessage}
        setError={setError}
        addAlert={addAlert}
        navigate={navigate}
      />
    </div>
  )
}