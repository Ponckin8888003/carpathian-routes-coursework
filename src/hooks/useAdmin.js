import { useContext } from 'react'
import AdminContext from '../context/AdminContext.js'

export default function useAdmin() {
  const value = useContext(AdminContext)
  if (value === null) {
    throw new Error('useAdmin потрібно викликати всередині AdminProvider')
  }
  return value
}
