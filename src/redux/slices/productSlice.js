import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
  products: getStorageJSON(localStorage, 'products', []),
  selectedProduct: null,
  filters: {
    category: '',
    search: '',
    minPrice: 0,
    maxPrice: 10000,
    sortBy: 'newest',
    condition: '',
  },
};

const saveToStorage = (products) => {
  try {
    localStorage.setItem('products', JSON.stringify(products));
  } catch {
    // Quota still exceeded even after compression — try saving without images
    // as a last resort (images stay visible in current session via Redux state)
    console.warn('localStorage quota exceeded — images may not persist after refresh');
    const slim = products.map(({ images: _imgs, image: _img, ...rest }) => rest);
    try { localStorage.setItem('products', JSON.stringify(slim)); } catch { /* full */ }
  }
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    addProduct: (state, action) => {
      state.products.push(action.payload);
      saveToStorage(state.products);
    },
    updateProduct: (state, action) => {
      const index = state.products.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.products[index] = action.payload;
        saveToStorage(state.products);
      }
    },
    deleteProduct: (state, action) => {
      state.products = state.products.filter(p => p.id !== action.payload);
      saveToStorage(state.products);
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    decreaseStock: (state, action) => {
      // action.payload = [{ id, quantity }, ...]
      action.payload.forEach(({ id, quantity }) => {
        const p = state.products.find(p => p.id === id);
        if (p) p.stock = Math.max(0, (p.stock || 0) - quantity);
      });
      saveToStorage(state.products);
    },
  },
});

export const { addProduct, updateProduct, deleteProduct, setSelectedProduct, setFilters, decreaseStock } = productSlice.actions;
export default productSlice.reducer;
