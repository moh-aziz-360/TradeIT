import { generateId, getStorageJSON } from '../utils/helpers';

// Simple deterministic hash (not cryptographic — for demo only)
const hashPassword = (password) => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const chr = password.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return `hashed_${Math.abs(hash).toString(36)}_${btoa(password.split('').reverse().join('').substring(0, 4))}`;
};

const generateToken = (userId) => {
  return btoa(`${userId}:${Date.now()}:${Math.random().toString(36)}`);
};

export const registerUser = ({ name, email, password, role }) => {
  const users = getStorageJSON(localStorage, 'users', []);
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this email already exists');
  }
  const newUser = {
    id: generateId(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashPassword(password),
    role,
    createdAt: new Date().toISOString(),
    avatar: null,
  };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  const { password: _pw, ...safeUser } = newUser;
  return safeUser;
};

export const upgradeUserToSeller = (userId) => {
  const users = getStorageJSON(localStorage, 'users', []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User not found');

  users[idx] = { ...users[idx], role: 'seller' };
  localStorage.setItem('users', JSON.stringify(users));

  const { password: _pw, ...safeUser } = users[idx];
  return safeUser;
};

export const loginUser = ({ email, password }) => {
  const users = getStorageJSON(localStorage, 'users', []);
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase().trim() &&
      u.password === hashPassword(password)
  );
  if (!user) throw new Error('Incorrect email or password');
  const { password: _pw, ...safeUser } = user;
  const token = generateToken(user.id);
  return { user: safeUser, token };
};

export const changePassword = ({ userId, currentPassword, newPassword }) => {
  const users = getStorageJSON(localStorage, 'users', []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User not found');
  if (users[idx].password !== hashPassword(currentPassword)) {
    throw new Error('Current password is incorrect');
  }
  users[idx].password = hashPassword(newPassword);
  localStorage.setItem('users', JSON.stringify(users));
};

export const deleteAccount = ({ userId, password }) => {
  const users = getStorageJSON(localStorage, 'users', []);
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  if (user.password !== hashPassword(password)) throw new Error('Incorrect password');
  const updated = users.filter((u) => u.id !== userId);
  localStorage.setItem('users', JSON.stringify(updated));
};

export const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const levels = [
    { label: 'Too short', color: '#dc3545' },
    { label: 'Weak', color: '#dc3545' },
    { label: 'Fair', color: '#ffc107' },
    { label: 'Good', color: '#17a2b8' },
    { label: 'Strong', color: '#28a745' },
    { label: 'Very strong', color: '#20c997' },
  ];
  return { score, ...levels[score] };
};
