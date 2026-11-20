import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from './authApi';

interface AuthState { user: AuthUser | null; }
const initialState: AuthState = { user: null };
const authSlice = createSlice({
  name: 'auth', initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<AuthUser>) { state.user = action.payload; },
    logoutSuccess(state) { state.user = null; },
  },
});
export const { loginSuccess, logoutSuccess } = authSlice.actions;
export default authSlice.reducer;
