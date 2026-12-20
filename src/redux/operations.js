import { createAsyncThunk } from '@reduxjs/toolkit';
import { createContact, getContacts, removeContact } from 'api/contactsApi';

// Skip a new request while another one is running (double clicks, StrictMode).
const notWhileLoading = (_, { getState }) => !getState().contacts.isLoading;

const toErrorMessage = error => error?.message || 'Щось пішло не так.';

export const fetchContacts = createAsyncThunk(
  'contacts/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await getContacts();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: notWhileLoading }
);

export const addContact = createAsyncThunk(
  'contacts/addContact',
  async ({ name, phone }, { rejectWithValue }) => {
    try {
      return await createContact({ name, phone });
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: notWhileLoading }
);

export const deleteContact = createAsyncThunk(
  'contacts/deleteContact',
  async (contactId, { rejectWithValue }) => {
    try {
      return await removeContact(contactId);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  { condition: notWhileLoading }
);
