export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'GHS',
  }).format(price);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const averageRating = (requests) => {
  const ratings = (requests || [])
    .map((r) => r?.review?.rating)
    .filter((r) => typeof r === 'number' && r > 0);
  if (!ratings.length) return { value: 0, count: 0 };
  const total = ratings.reduce((sum, n) => sum + n, 0);
  return { value: total / ratings.length, count: ratings.length };
};

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const safeJsonParse = (rawValue, fallback = null) => {
  if (!rawValue) return fallback;
  try {
    const parsed = JSON.parse(rawValue);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

export const getStorageJSON = (storage, key, fallback = null) => {
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  return safeJsonParse(storage.getItem(key), fallback);
};
