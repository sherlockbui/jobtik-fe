/* eslint-disable no-param-reassign */
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  unreadCount: 0,
  notifications: [],
  isLoading: false,
  isListOpen: false
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setUnreadCount: (state, action) => {
      state.unreadCount = action.payload
    },
    addNotification: (state, action) => {
      const payload =
        action.payload?.isRead !== undefined
          ? action.payload
          : { ...action.payload, isRead: action.payload?.is_read ?? false }
      // Check if notification already exists
      const exists = state.notifications.some(n => n.id === payload.id)
      if (!exists) {
        state.notifications.unshift(payload)
        state.unreadCount += 1
      }
    },
    addNotifications: (state, action) => {
      const notifications = Array.isArray(action.payload) ? action.payload : [action.payload]
      let addedCount = 0
      notifications.forEach(notification => {
        const payload =
          notification?.isRead !== undefined
            ? notification
            : { ...notification, isRead: notification?.is_read ?? false }
        const exists = state.notifications.some(n => n.id === payload.id)
        if (!exists) {
          state.notifications.unshift(payload)
          addedCount += 1
        }
      })
      state.unreadCount += addedCount
    },
    setNotifications: (state, action) => {
      state.notifications = action.payload
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    openList: state => {
      state.isListOpen = true
    },
    closeList: state => {
      state.isListOpen = false
    },
    markAsRead: (state, action) => {
      const id = action.payload
      const found = state.notifications.find(n => n.id === id)
      if (found && !found.isRead) {
        found.isRead = true
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },
    resetNotifications: state => {
      state.unreadCount = 0
      state.notifications = []
      state.isListOpen = false
    }
  }
})

export const {
  setUnreadCount,
  addNotification,
  addNotifications,
  setNotifications,
  setLoading,
  openList,
  closeList,
  markAsRead,
  resetNotifications
} = notificationSlice.actions

export default notificationSlice.reducer
