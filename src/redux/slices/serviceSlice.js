import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
    services: getStorageJSON(localStorage, 'services', []),
};

const save = (services) => {
    try {
        localStorage.setItem('services', JSON.stringify(services));
    } catch {
        const slim = services.map(({ images: _i, ...rest }) => rest);
        try { localStorage.setItem('services', JSON.stringify(slim)); } catch { /* full */ }
    }
};

const serviceSlice = createSlice({
    name: 'services',
    initialState,
    reducers: {
        setServices: (state, action) => {
            state.services = Array.isArray(action.payload) ? action.payload : [];
            save(state.services);
        },
        addService: (state, action) => {
            state.services.push(action.payload);
            save(state.services);
        },
        updateService: (state, action) => {
            const idx = state.services.findIndex((s) => s.id === action.payload.id);
            if (idx !== -1) { state.services[idx] = action.payload; save(state.services); }
        },
        deleteService: (state, action) => {
            state.services = state.services.filter((s) => s.id !== action.payload);
            save(state.services);
        },
        toggleServiceStatus: (state, action) => {
            const s = state.services.find((sv) => sv.id === action.payload);
            if (s) { s.status = s.status === 'active' ? 'paused' : 'active'; save(state.services); }
        },
    },
});

export const { setServices, addService, updateService, deleteService, toggleServiceStatus } = serviceSlice.actions;
export default serviceSlice.reducer;
