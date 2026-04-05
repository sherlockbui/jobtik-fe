import React, { createContext, useReducer } from 'react'

export const ACTION_LOADING_BUTTON = 'ACTION_LOADING_BUTTON'
export const ACTION_LOADING_TABLE = 'ACTION_LOADING_TABLE'
export const ACTION_LOGOUT = 'ACTION_LOGOUT'

const ContextGlobal = createContext(null)

const ContextProvider = props => {
  const initState = {
    isLoadingButton: false,
    isLoadingTable: false
  }

  const [state, dispatch] = useReducer((state, action) => {
    let newState = state
    switch (action.type) {
      case ACTION_LOADING_BUTTON: {
        newState = { ...state, isLoadingButton: action.payload }
        break
      }
      case ACTION_LOADING_TABLE: {
        newState = { ...state, isLoadingTable: action.payload }
        break
      }
      case ACTION_LOGOUT: {
        newState = { ...state, user: null }
        break
      }
    }
    return newState
  }, initState)

  return <ContextGlobal.Provider value={{ state, dispatch }}>{props.children}</ContextGlobal.Provider>
}

export { ContextGlobal, ContextProvider }
