// Simulated API service using localStorage as the data store
import { getStorageJSON } from '../utils/helpers';

export const getProducts = () => {
  return getStorageJSON(localStorage, 'products', []);
};

export const getProductById = (id) => {
  const products = getProducts();
  return products.find((p) => p.id === id) || null;
};

export const getUsers = () => {
  return getStorageJSON(localStorage, 'users', []);
};

export const getOrders = () => {
  return getStorageJSON(localStorage, 'orders', []);
};

export const getOrdersByUser = (userId) => {
  return getOrders().filter((o) => o.userId === userId);
};

export const getOrdersBySeller = (sellerId) => {
  return getOrders().filter((o) =>
    o.items.some((item) => item.sellerId === sellerId)
  );
};
