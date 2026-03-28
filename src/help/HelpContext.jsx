import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { pageHelp, roleChecklists, walkthroughs } from './helpContent'

const HelpContext = createContext(null)

function buildDefaultChecklist(role) {
  return (roleChecklists[role] || []).map((label, index) => ({ id: `${role}-${index}`, label, done: false }))
}

export function HelpProvider({ children }) {
  const { profile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const role = profile?.role || 'dispatcher'
  const storageKey = `zinfiniteHelpChecklist:${role}`

  const [isOpen, setIsOpen] = useState(false)
  const [walkthroughIndex, setWalkthroughIndex] = useState(-1)
  const [highlightRect, setHighlightRect] = useState(null)
  const [checklist, setChecklist] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? JSON.parse(raw) : buildDefaultChecklist(role)
    } catch {
      return buildDefaultChecklist(role)
    }
  })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      setChecklist(raw ? JSON.parse(raw) : buildDefaultChecklist(role))
    } catch {
      setChecklist(buildDefaultChecklist(role))
    }
  }, [role, storageKey])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checklist))
    } catch {}
  }, [checklist, storageKey])

  const steps = walkthroughs[role] || []
  const activeStep = walkthroughIndex >= 0 ? steps[walkthroughIndex] : null
  const currentPageHelp = pageHelp[location.pathname] || {
    title: 'Workspace help',
    summary: 'Use the help center to learn the current page, launch a walkthrough, and track training progress.',
    quickActions: [],
    tips: []
  }

  useEffect(() => {
    if (!activeStep) {
      setHighlightRect(null)
      return
    }

    if (location.pathname !== activeStep.route) {
      navigate(activeStep.route)
      return
    }

    const timer = window.setTimeout(() => {
      const target = document.querySelector(activeStep.selector)
      if (!target) {
        setHighlightRect(null)
        return
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      const rect = target.getBoundingClientRect()
      setHighlightRect({
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
      })
    }, 280)

    return () => window.clearTimeout(timer)
  }, [activeStep, location.pathname, navigate])

  useEffect(() => {
    if (!activeStep) return
    const handleResize = () => {
      const target = document.querySelector(activeStep.selector)
      if (!target) return
      const rect = target.getBoundingClientRect()
      setHighlightRect({
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
      })
    }
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleResize, { passive: true })
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleResize)
    }
  }, [activeStep])

  const completedCount = checklist.filter((item) => item.done).length

  const value = useMemo(() => ({
    role,
    isOpen,
    setIsOpen,
    toggleOpen: () => setIsOpen((prev) => !prev),
    currentPageHelp,
    checklist,
    completedCount,
    resetChecklist: () => setChecklist(buildDefaultChecklist(role)),
    toggleChecklistItem: (id) => setChecklist((prev) => prev.map((item) => item.id === id ? { ...item, done: !item.done } : item)),
    startWalkthrough: () => {
      setIsOpen(false)
      setWalkthroughIndex(0)
    },
    stopWalkthrough: () => {
      setWalkthroughIndex(-1)
      setHighlightRect(null)
    },
    nextStep: () => setWalkthroughIndex((prev) => {
      const next = prev + 1
      if (next >= steps.length) return -1
      return next
    }),
    previousStep: () => setWalkthroughIndex((prev) => Math.max(-1, prev - 1)),
    walkthroughStep: activeStep,
    walkthroughIndex,
    walkthroughCount: steps.length,
    highlightRect,
  }), [role, isOpen, currentPageHelp, checklist, completedCount, activeStep, walkthroughIndex, steps.length, highlightRect])

  return <HelpContext.Provider value={value}>{children}</HelpContext.Provider>
}

export function useHelp() {
  const value = useContext(HelpContext)
  if (!value) {
    throw new Error('useHelp must be used inside HelpProvider')
  }
  return value
}
