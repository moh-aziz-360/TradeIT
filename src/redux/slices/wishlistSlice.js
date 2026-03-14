import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
  items: getStorageJSON(localStorage, 'wishlist', []),
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const id = action.payload;
      const idx = state.items.indexOf(id);
      if (idx !== -1) state.items.splice(idx, 1);
      else state.items.push(id);
      localStorage.setItem('wishlist', JSON.stringify(state.items));
    },
    clearWishlist: (state) => {
      state.items = [];
      localStorage.removeItem('wishlist');
    },
  },
});

export const { toggleWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
