import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db, isConfigured } from './firebase';

const uniqueById = (items) => {
    const map = new Map();
    (items || []).forEach((item) => {
        if (item?.id) map.set(item.id, item);
    });
    return [...map.values()];
};

const docsToArray = (snapshot) => snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

const syncOwnedCollection = async ({ collectionName, ownerField, ownerId, nextItems, batch }) => {
    const ownQuery = query(collection(db, collectionName), where(ownerField, '==', ownerId));
    const existingSnap = await getDocs(ownQuery);
    const existing = docsToArray(existingSnap);

    const nextById = new Map((nextItems || []).filter((x) => x?.id).map((x) => [x.id, x]));

    existing.forEach((item) => {
        if (!nextById.has(item.id)) {
            batch.delete(doc(db, collectionName, item.id));
        }
    });

    nextById.forEach((item, id) => {
        batch.set(doc(db, collectionName, id), { ...item, id }, { merge: true });
    });
};

export const fetchMarketplaceSnapshot = async (userId = null) => {
    if (!isConfigured || !db) return null;

    try {
        const servicesSnap = await getDocs(collection(db, 'services'));
        const services = docsToArray(servicesSnap);

        if (!userId) {
            return {
                services,
                requests: [],
                notifications: [],
                notificationPreferences: {},
                updatedAt: new Date().toISOString(),
            };
        }

        const reqCustomerSnap = await getDocs(
            query(collection(db, 'serviceRequests'), where('customerId', '==', userId))
        );
        const reqProviderSnap = await getDocs(
            query(collection(db, 'serviceRequests'), where('providerId', '==', userId))
        );

        const requests = uniqueById([...docsToArray(reqCustomerSnap), ...docsToArray(reqProviderSnap)]);

        const notificationsSnap = await getDocs(
            query(collection(db, 'notifications'), where('userId', '==', userId))
        );

        const preferenceSnap = await getDoc(doc(db, 'notificationPreferences', userId));
        const preferences = preferenceSnap.exists() ? { [userId]: preferenceSnap.data() } : {};

        return {
            services,
            requests,
            notifications: docsToArray(notificationsSnap),
            notificationPreferences: preferences,
            updatedAt: new Date().toISOString(),
        };
    } catch {
        return null;
    }
};

export const saveMarketplaceSnapshot = async (payload, userId = null) => {
    if (!isConfigured || !db || !userId) return false;

    try {
        const services = (payload?.services || []).filter((s) => s?.providerId === userId);
        const requests = (payload?.requests || []).filter(
            (r) => r?.customerId === userId || r?.providerId === userId
        );
        const notifications = (payload?.notifications || []).filter((n) => n?.userId === userId);

        const batch = writeBatch(db);

        await syncOwnedCollection({
            collectionName: 'services',
            ownerField: 'providerId',
            ownerId: userId,
            nextItems: services,
            batch,
        });

        // Requests owned by customer or provider: sync both views and then upsert union set.
        const reqByCustomer = await getDocs(
            query(collection(db, 'serviceRequests'), where('customerId', '==', userId))
        );
        const reqByProvider = await getDocs(
            query(collection(db, 'serviceRequests'), where('providerId', '==', userId))
        );
        const existingReq = uniqueById([...docsToArray(reqByCustomer), ...docsToArray(reqByProvider)]);
        const nextReqById = new Map(requests.filter((r) => r?.id).map((r) => [r.id, r]));

        existingReq.forEach((r) => {
            if (!nextReqById.has(r.id)) {
                batch.delete(doc(db, 'serviceRequests', r.id));
            }
        });
        nextReqById.forEach((r, id) => {
            batch.set(doc(db, 'serviceRequests', id), { ...r, id }, { merge: true });
        });

        await syncOwnedCollection({
            collectionName: 'notifications',
            ownerField: 'userId',
            ownerId: userId,
            nextItems: notifications,
            batch,
        });

        const prefs = payload?.notificationPreferences?.[userId] || payload?.notificationPreferences || {};
        batch.set(doc(db, 'notificationPreferences', userId), prefs, { merge: true });

        await batch.commit();
        return true;
    } catch {
        return false;
    }
};
