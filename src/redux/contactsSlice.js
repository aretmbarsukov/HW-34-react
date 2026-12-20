import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { addContact, deleteContact, fetchContacts } from './operations';

const operations = [fetchContacts, addContact, deleteContact];

const contactsSlice = createSlice({
  name: 'contacts',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },
  extraReducers: builder => {
    builder
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addContact.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(deleteContact.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
      })
      .addMatcher(isAnyOf(...operations.map(op => op.pending)), state => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(...operations.map(op => op.fulfilled)), state => {
        state.isLoading = false;
      })
      .addMatcher(
        isAnyOf(...operations.map(op => op.rejected)),
        (state, action) => {
          state.isLoading = false;
          state.error = action.payload ?? action.error.message;
        }
      );
  },
});

export const contactsReducer = contactsSlice.reducer;
