import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const SESSION_KEY = 'auth_session';

const savedSession = (() => {
  const localSession = getStorageJSON(localStorage, SESSION_KEY, null);
  if (localSession) return localSession;
  return getStorageJSON(sessionStorage, SESSION_KEY, null);
})();

const initialState = {
  user: savedSession?.user || null,
  isAuthenticated: !!savedSession?.user,
  token: savedSession?.token || null,
  loading: false,
  error: null,
  rememberMe: !!localStorage.getItem(SESSION_KEY),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    login: (state, action) => {
      const { user, token, rememberMe } = action.payload;
      state.user = user;
      state.isAuthenticated = true;
      state.token = token;
      state.rememberMe = rememberMe;
      state.loading = false;
      state.error = null;
      const session = JSON.stringify({ user, token });
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, session);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, session);
        localStorage.removeItem(SESSION_KEY);
      }
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    },
    updateProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      const session = JSON.stringify({ user: state.user, token: state.token });
      if (state.rememberMe) {
        localStorage.setItem(SESSION_KEY, session);
      } else {
        sessionStorage.setItem(SESSION_KEY, session);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { setLoading, setError, login, logout, updateProfile, clearError } = authSlice.actions;
export default authSlice.reducer;
