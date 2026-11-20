import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface GasFilterState {
  name: string;
  concentrationLimit: number;
}

const initialState: GasFilterState = {
  name: '',
  // Backend interprets `concentration` as an upper limit (ppm <= value).
  // 10000 includes the gases in the demonstration dataset by default.
  concentrationLimit: 10000,
};

const filterSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<Partial<GasFilterState>>) {
      Object.assign(state, action.payload);
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const { setFilter, resetFilters } = filterSlice.actions;
export default filterSlice.reducer;
