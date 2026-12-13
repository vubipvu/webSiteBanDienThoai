import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type ColorTheme = 'dark' | 'light'

const KEY = 'atm66_color_theme'

type Ctx = {
  theme: ColorTheme
  setTheme: (theme: ColorTheme) => void
}

const ThemeContext = createContext<Ctx | null>(null)

function readStored(): ColorTheme {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    /* ignore */
  }
  return 'dark'
}

function applyTheme(theme: ColorTheme) {
  document.documentElement.setAttribute('data-theme', theme)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ColorTheme>(() => {
    if (typeof document !== 'undefined') {
      const current = document.documentElement.getAttribute('data-theme')
      if (current === 'light' || current === 'dark') return current
    }
    return 'dark'
  })

  useEffect(() => {
    const next = readStored()
    setThemeState(next)
    applyTheme(next)
  }, [])

  const setTheme = (next: ColorTheme) => {
    setThemeState(next)
    applyTheme(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* ignore */
    }
  }

  const value = useMemo(() => ({ theme, setTheme }), [theme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
