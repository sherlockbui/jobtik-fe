import { combineReducers, configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import notificationReducer from './notificationSlice'
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from 'redux-persist'
import storage from 'redux-persist/lib/storage/session'
import autoMergeLevel2 from 'redux-persist/lib/stateReconciler/autoMergeLevel2'
import { getAuthToken, getRefreshToken } from '../utils/cookie'

const persistConfig = {
  key: 'root',
  storage,
  stateReconciler: autoMergeLevel2,
  whitelist: ['auth', 'notification']
}

const rootReducer = combineReducers({
  auth: authReducer,
  notification: notificationReducer
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

// Initialize store with tokens from cookie if available (for "Remember Me" feature)
// This ensures user stays logged in after page refresh if they checked "Remember Me"
const tokenFromCookie = getAuthToken()
const refreshTokenFromCookie = getRefreshToken()
const initialState = tokenFromCookie
  ? {
      auth: {
        accessToken: tokenFromCookie,
        refreshToken: refreshTokenFromCookie,
        user: null,
        permissions: []
      }
    }
  : undefined

const store = configureStore({
  reducer: persistedReducer,
  preloadedState: initialState,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]
      }
    })
})

export const persistor = persistStore(store)

export default store
