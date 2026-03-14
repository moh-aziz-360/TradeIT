import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
  reviews: getStorageJSON(localStorage, 'reviews', []),
};

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    addReview: (state, action) => {
      // One review per user per product — remove existing first
      state.reviews = state.reviews.filter(
        (r) => !(r.productId === action.payload.productId && r.userId === action.payload.userId)
      );
      state.reviews.push(action.payload);
      localStorage.setItem('reviews', JSON.stringify(state.reviews));
    },
    deleteReview: (state, action) => {
      state.reviews = state.reviews.filter((r) => r.id !== action.payload);
      localStorage.setItem('reviews', JSON.stringify(state.reviews));
    },
  },
});

export const { addReview, deleteReview } = reviewSlice.actions;
export default reviewSlice.reducer;
