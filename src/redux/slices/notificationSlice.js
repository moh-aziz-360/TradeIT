import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON, generateId } from '../../utils/helpers';

const initialState = {
    items: getStorageJSON(localStorage, 'serviceNotifications', []),
    preferences: getStorageJSON(localStorage, 'notificationPreferences', {}),
};

const save = (state) => {
    try {
        localStorage.setItem('serviceNotifications', JSON.stringify(state.items));
        localStorage.setItem('notificationPreferences', JSON.stringify(state.preferences));
    } catch {
        // ignore quota
    }
};

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        setNotificationState: (state, action) => {
            const payload = action.payload || {};
            state.items = Array.isArray(payload.items) ? payload.items : [];
            state.preferences = payload.preferences && typeof payload.preferences === 'object'
                ? payload.preferences
                : {};
            save(state);
        },
        addNotification: (state, action) => {
            const n = {
                id: generateId(),
                createdAt: new Date().toISOString(),
                read: false,
                channel: 'in_app',
                ...action.payload,
            };
            state.items.unshift(n);
            state.items = state.items.slice(0, 200);
            save(state);
        },
        markNotificationRead: (state, action) => {
            const item = state.items.find((n) => n.id === action.payload);
            if (item) {
                item.read = true;
                save(state);
            }
        },
        markAllNotificationsRead: (state, action) => {
            const userId = action.payload;
            state.items.forEach((n) => {
                if (n.userId === userId) n.read = true;
            });
            save(state);
        },
        setNotificationPreferences: (state, action) => {
            const { userId, preferences } = action.payload;
            if (!userId) return;
            state.preferences[userId] = {
                inApp: true,
                email: false,
                push: false,
                ...state.preferences[userId],
                ...preferences,
            };
            save(state);
        },
    },
});

export const {
    setNotificationState,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    setNotificationPreferences,
} = notificationSlice.actions;

export default notificationSlice.reducer;
