import { AssistantType } from "@app/model/Assistant";
import { ErrorType } from "@app/model/ResponseType";
import { getAssistantList } from "@domain/redux/e-plantation/assistant/actions"
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state";
import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  assistants: makeResponse<AssistantType[], ErrorType>(),
}

export type AssistantState = typeof initialState

export const assistantSlice = createSlice({
  name: 'assistantSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // GET USER LIST
      .addCase(getAssistantList.pending, createPending('assistants'))
      .addCase(getAssistantList.fulfilled, createFulfilled('assistants'))
      .addCase(getAssistantList.rejected, createRejected('assistants'))
  }
})