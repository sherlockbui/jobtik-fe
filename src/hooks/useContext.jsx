import { useContext } from 'react'
import { ContextGlobal } from '../contexts'

export const useContextGlobal = () => {
  return useContext(ContextGlobal)
}
