import { configureStore } from '@reduxjs/toolkit';
import { contactsReducer } from './contactsSlice';
import { filterReducer } from './filterSlice';

export const createAppStore = preloadedState =>
  configureStore({
    reducer: {
      contacts: contactsReducer,
      filter: filterReducer,
    },
    preloadedState,
  });

export const store = createAppStore();
