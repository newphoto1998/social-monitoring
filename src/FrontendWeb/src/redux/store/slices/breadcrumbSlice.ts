import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from "@reduxjs/toolkit";

export interface BreadcrumbItem {
  label: string;
  path: string | null;
}

interface BreadcrumbState {
  paths: BreadcrumbItem[];
}

const initialState: BreadcrumbState = {
  paths: [],
};

const breadcrumbSlice = createSlice({
  name: 'breadcrumb',
  initialState,
  reducers: {
    setPaths: (state, action: PayloadAction<BreadcrumbItem[]>) => {
      state.paths = action.payload;
    },
    clearPaths: (state) => {
      state.paths = [];
    },
  },
});

export const { setPaths, clearPaths } = breadcrumbSlice.actions;
export default breadcrumbSlice.reducer;