/**
 * AppContext.jsx
 *
 * WHY ONE CONTEXT?
 * We combine theme + invoice state because they're both global.
 * For a larger app you'd split them. Here, one context keeps
 * the code simple and is easier to reason about.
 *
 * WHY useReducer OVER useState?
 * useReducer is better when state is complex (objects with many
 * fields) or when multiple pieces of state update together.
 * It also separates what happened (action) from how it updates
 * state (reducer), making logic easier to test and explain.
 */

import { createContext, useContext, useReducer, useEffect } from 'react'
import { loadFromStorage, saveToStorage } from '../utils/helpers'

// ─── Initial State ────────────────────────────────────────────
const initialState = {
  invoices:    loadFromStorage('invoices') || [],
  filter:      'all',           // 'all' | 'draft' | 'pending' | 'paid'
  theme:       loadFromStorage('theme') || 'light',
  view:        'list',          // 'list' | 'detail' | 'form'
  selectedId:  null,            // id of invoice being viewed/edited
  editMode:    false,           // true = editing, false = creating
}

// ─── Action Types ─────────────────────────────────────────────
// Using string constants prevents typos. You'd get a silent bug
// if you mistyped 'CREATE_INVOICE' without these.
export const ACTIONS = {
  CREATE_INVOICE:  'CREATE_INVOICE',
  UPDATE_INVOICE:  'UPDATE_INVOICE',
  DELETE_INVOICE:  'DELETE_INVOICE',
  SET_STATUS:      'SET_STATUS',
  SET_FILTER:      'SET_FILTER',
  TOGGLE_THEME:    'TOGGLE_THEME',
  NAVIGATE:        'NAVIGATE',
}

// ─── Reducer ──────────────────────────────────────────────────
// Pure function: given current state + action, returns new state.
// Pure means: no side effects, same input always gives same output.
// This predictability is the core benefit of useReducer.
function appReducer(state, action) {
  switch (action.type) {

    case ACTIONS.CREATE_INVOICE:
      return {
        ...state,
        invoices: [...state.invoices, action.payload],
        view: 'list',
      }

    case ACTIONS.UPDATE_INVOICE:
      return {
        ...state,
        invoices: state.invoices.map(inv =>
          inv.id === action.payload.id ? action.payload : inv
        ),
        view:       'detail',
        editMode:   false,
      }

    case ACTIONS.DELETE_INVOICE:
      return {
        ...state,
        invoices:   state.invoices.filter(inv => inv.id !== action.payload),
        view:       'list',
        selectedId: null,
      }

    case ACTIONS.SET_STATUS:
      return {
        ...state,
        invoices: state.invoices.map(inv =>
          inv.id === action.payload.id
            ? { ...inv, status: action.payload.status }
            : inv
        ),
      }

    case ACTIONS.SET_FILTER:
      return { ...state, filter: action.payload }

    case ACTIONS.TOGGLE_THEME:
      return {
        ...state,
        theme: state.theme === 'light' ? 'dark' : 'light',
      }

    case ACTIONS.NAVIGATE:
      return {
        ...state,
        view:       action.payload.view,
        selectedId: action.payload.id   ?? state.selectedId,
        editMode:   action.payload.edit ?? false,
      }

    default:
      return state
  }
}

// ─── Context Creation ─────────────────────────────────────────
const AppContext = createContext(null)

// ─── Provider Component ───────────────────────────────────────
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Persist invoices to localStorage whenever they change.
  // useEffect with [state.invoices] means: run this side effect
  // whenever the invoices array changes. Side effects (things that
  // affect the outside world) don't belong in the reducer.
  useEffect(() => {
    saveToStorage('invoices', state.invoices)
  }, [state.invoices])

  // Persist theme preference
  useEffect(() => {
    saveToStorage('theme', state.theme)
    // Apply theme to the HTML element so CSS custom properties work globally
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [state.theme])

  // Apply theme on first render (for users returning to the app)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

// ─── Custom Hook ──────────────────────────────────────────────
// Encapsulates the useContext call so components don't need to
// import AppContext directly. Also lets you add error handling:
// if useApp() is called outside a Provider, you get a clear error.
export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
