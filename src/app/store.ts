import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import filtersReducer from '../features/filters/filterSlice';
import gasesReducer from '../features/gases/gasesSlice';

export const store = configureStore({
  reducer: { auth: authReducer, filters: filtersReducer, gases: gasesReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
  devTools: true,
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
