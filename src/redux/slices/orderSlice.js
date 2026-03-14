import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
  orders: getStorageJSON(localStorage, 'orders', []),
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    createOrder: (state, action) => {
      state.orders.push(action.payload);
      localStorage.setItem('orders', JSON.stringify(state.orders));
    },
    updateOrderStatus: (state, action) => {
      const order = state.orders.find(o => o.id === action.payload.id);
      if (order) {
        order.status = action.payload.status;
        localStorage.setItem('orders', JSON.stringify(state.orders));
      }
    },
  },
});

export const { createOrder, updateOrderStatus } = orderSlice.actions;
export default orderSlice.reducer;
