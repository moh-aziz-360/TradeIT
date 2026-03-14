import { createSlice } from '@reduxjs/toolkit';
import { getStorageJSON } from '../../utils/helpers';

const initialState = {
    requests: getStorageJSON(localStorage, 'serviceRequests', []),
};

const save = (requests) => {
    try { localStorage.setItem('serviceRequests', JSON.stringify(requests)); } catch { /* quota */ }
};

const normalizeRequest = (payload) => ({
    ...payload,
    status: payload.status === 'accepted' ? 'confirmed' : payload.status,
    messages: Array.isArray(payload.messages) ? payload.messages : [],
    payment: payload.payment || null,
    booking: payload.booking || null,
    review: payload.review || null,
    providerReviewReply: payload.providerReviewReply || null,
});

const serviceRequestSlice = createSlice({
    name: 'serviceRequests',
    initialState,
    reducers: {
        setRequests: (state, action) => {
            const input = Array.isArray(action.payload) ? action.payload : [];
            state.requests = input.map(normalizeRequest);
            save(state.requests);
        },
        createRequest: (state, action) => {
            state.requests.push(normalizeRequest(action.payload));
            save(state.requests);
        },
        updateRequestStatus: (state, action) => {
            const req = state.requests.find((r) => r.id === action.payload.id);
            if (req) {
                req.status = action.payload.status;
                if (action.payload.booking) {
                    req.booking = { ...(req.booking || {}), ...action.payload.booking };
                }
                save(state.requests);
            }
        },
        addRequestMessage: (state, action) => {
            const req = state.requests.find((r) => r.id === action.payload.id);
            if (req) {
                if (!Array.isArray(req.messages)) req.messages = [];
                req.messages.push(action.payload.message);
                save(state.requests);
            }
        },
        updateRequestPayment: (state, action) => {
            const req = state.requests.find((r) => r.id === action.payload.id);
            if (req) {
                req.payment = {
                    ...(req.payment || {}),
                    ...action.payload.payment,
                };
                save(state.requests);
            }
        },
        addRequestReview: (state, action) => {
            const req = state.requests.find((r) => r.id === action.payload.id);
            if (req) {
                req.review = action.payload.review;
                save(state.requests);
            }
        },
        addProviderReviewReply: (state, action) => {
            const req = state.requests.find((r) => r.id === action.payload.id);
            if (req) {
                req.providerReviewReply = action.payload.reply;
                save(state.requests);
            }
        },
        deleteRequest: (state, action) => {
            state.requests = state.requests.filter((r) => r.id !== action.payload);
            save(state.requests);
        },
        normalizeLegacyRequests: (state) => {
            state.requests = state.requests.map(normalizeRequest);
            save(state.requests);
        },
    },
});

export const {
    setRequests,
    createRequest,
    updateRequestStatus,
    addRequestMessage,
    updateRequestPayment,
    addRequestReview,
    addProviderReviewReply,
    deleteRequest,
    normalizeLegacyRequests,
} = serviceRequestSlice.actions;
export default serviceRequestSlice.reducer;
