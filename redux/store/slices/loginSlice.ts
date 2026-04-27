/* eslint-disable @typescript-eslint/no-explicit-any */
// redux/authSlice.js

import { UserSchema } from "@/lib/schemas/auth/auth.schema";
import { RootState } from "@/redux/store";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  accessToken: "",
  userProfile: {} as UserSchema,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthData: (state, action) => {
      const { accessToken, userProfile } = action.payload;
      state.accessToken = accessToken;
      state.userProfile = userProfile;
    },
    clearAuthData: (state) => {
      state.accessToken = "";
      state.userProfile = {} as UserSchema; // Reset to initial state
    },
  },
});

export const { setAuthData, clearAuthData } = authSlice.actions;
export const selectAuthLogin = (state: RootState) => state.auth;

export default authSlice.reducer;
