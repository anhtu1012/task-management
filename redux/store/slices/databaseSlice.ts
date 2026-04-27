import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface DatabaseState {
  selectedDatabase: {
    id: string;
    name: string;
  } | null;
}

const initialState: DatabaseState = {
  selectedDatabase: null,
};

const databaseSlice = createSlice({
  name: "database",
  initialState,
  reducers: {
    setSelectedDatabase(
      state,
      action: PayloadAction<{ id: string; name: string } | null>,
    ) {
      state.selectedDatabase = action.payload;
    },
  },
});

export const { setSelectedDatabase } = databaseSlice.actions;
export default databaseSlice.reducer;
