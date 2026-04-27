import { combineReducers } from "@reduxjs/toolkit";
import databaseReducer from "./store/slices/databaseSlice";
import authReducer from "./store/slices/loginSlice";
import taskReducer from "./store/slices/taskSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  tasks: taskReducer,
  database: databaseReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
