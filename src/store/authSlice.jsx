import { createSlice } from '@reduxjs/toolkit'
/* eslint-disable */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken: null,
    refreshToken: null,
    user: null,
    permissions: []
  },
  reducers: {
    setToken: (state, action) => {
      state.accessToken = action.payload
    },
    setRefreshToken: (state, action) => {
      state.refreshToken = action.payload
    },
    setTokens: (state, action) => {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
    },
    setPermissions: (state, action) => {
      state.permissions = action.payload
    },
    setUser: (state, action) => {
      state.user = action.payload
    },
    clearToken: state => {
      state.accessToken = null
      state.refreshToken = null
    }
  }
})

export const { setToken, setRefreshToken, setTokens, clearToken, setPermissions, setUser } = authSlice.actions
export default authSlice.reducer
