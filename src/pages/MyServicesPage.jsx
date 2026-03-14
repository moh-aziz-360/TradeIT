import React, { useMemo, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    FaTools, FaPlusCircle, FaEdit, FaTrash, FaPause, FaPlay,
    FaInbox, FaCheckCircle, FaTimesCircle, FaBan, FaDollarSign,
    FaCalendarAlt, FaPaperPlane, FaComments, FaClock, FaStar, FaBell,
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { deleteService, toggleServiceStatus } from '../redux/slices/serviceSlice';
import {
    updateRequestStatus,
    deleteRequest,
    addRequestMessage,
    updateRequestPayment,
    addRequestReview,
    addProviderReviewReply,
    normalizeLegacyRequests,
} from '../redux/slices/serviceRequestSlice';
import {
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    setNotificationPreferences,
} from '../redux/slices/notificationSlice';
import { formatDate, formatDateTime, formatPrice, generateId, averageRating } from '../utils/helpers';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
import '../components/services/Service.css';

const MyServicesPage = () => {
    const { user } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const allServices = useSelector((s) => s.services.services);
    const allRequestsStore = useSelector((s) => s.serviceRequests.requests);
    const notifications = useSelector((s) => s.notifications.items.filter((n) => n.userId === user?.id));
    const notificationPrefs = useSelector((s) => s.notifications.preferences[user?.id] || { inApp: true, email: false, push: false });

    useEffect(() => {
        dispatch(normalizeLegacyRequests());
    }, [dispatch]);

    const myServices = useMemo(() => allServices.filter((sv) => sv.providerId === user?.id), [allServices, user?.id]);
    const incomingRequests = useMemo(() => allRequestsStore.filter((r) => r.providerId === user?.id), [allRequestsStore, user?.id]);
    const sentRequests = useMemo(() => allRequestsStore.filter((r) => r.customerId === user?.id), [allRequestsStore, user?.id]);

    const providerRating = useMemo(() => averageRating(incomingRequests), [incomingRequests]);

    const canManageListings = myServices.length > 0 || incomingRequests.length > 0;
    const [activeTab, setActiveTab] = useState(canManageListings ? 'listings' : 'sent');
    const [openThreadId, setOpenThreadId] = useState(null);
    const [replyDrafts, setReplyDrafts] = useState({});
    const [altDateDrafts, setAltDateDrafts] = useState({});
    const [altTimeDrafts, setAltTimeDrafts] = useState({});
    const [reviewDrafts, setReviewDrafts] = useState({});
    const [ratingDrafts, setRatingDrafts] = useState({});
    const [providerReplyDrafts, setProviderReplyDrafts] = useState({});

    const incomingPendingCount = incomingRequests.filter((r) => r.status === 'pending').length;
    const sentPendingCount = sentRequests.filter((r) => r.status === 'pending').length;
    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleDelete = (id) => {
        if (!window.confirm('Delete this service? This cannot be undone.')) return;
        dispatch(deleteService(id));
        toast.success('Service deleted.');
    };

    const handleToggle = (id) => {
        dispatch(toggleServiceStatus(id));
        const svc = myServices.find((s) => s.id === id);
        toast.info(svc?.status === 'active' ? 'Service paused.' : 'Service activated.');
    };

    const notifyUser = (targetUserId, title, message) => {
        if (!targetUserId) return;
        dispatch(addNotification({ userId: targetUserId, type: 'service_update', title, message, link: '/my-services' }));
    };

    const handleRequestStatus = (req, status, fromCustomer = false) => {
        const update = { id: req.id, status };
        dispatch(updateRequestStatus(update));

        if (status === 'confirmed') {
            toast.success('Booking confirmed.');
            notifyUser(req.customerId, 'Booking Confirmed', `${req.providerName} confirmed your booking for ${req.serviceTitle}.`);
        } else if (status === 'in_progress') {
            toast.info('Booking marked in progress.');
            notifyUser(req.customerId, 'Service In Progress', `${req.providerName} started work on ${req.serviceTitle}.`);
        } else if (status === 'completed') {
            const escrowStatus = req.payment?.gateway === 'Pay on Delivery' ? 'collected' : 'released';
            dispatch(updateRequestPayment({
                id: req.id,
                payment: {
                    escrowStatus,
                    receiptIssued: true,
                    releasedAt: new Date().toISOString(),
                },
            }));
            toast.success(fromCustomer ? 'Completion confirmed and escrow released.' : 'Marked as completed. Awaiting customer confirmation.');
            notifyUser(req.customerId, 'Service Completed', `${req.serviceTitle} was marked completed. Please confirm and leave a review.`);
        } else if (status === 'declined') {
            dispatch(updateRequestPayment({ id: req.id, payment: { escrowStatus: 'refunded', refunded: true } }));
            toast.info('Booking declined and payment marked refunded.');
            notifyUser(req.customerId, 'Booking Declined', `${req.providerName} declined your booking for ${req.serviceTitle}.`);
        } else if (status === 'cancelled') {
            dispatch(updateRequestPayment({ id: req.id, payment: { escrowStatus: 'refunded', refunded: true } }));
            toast.info('Booking cancelled and refunded.');
            notifyUser(req.providerId, 'Booking Cancelled', `${req.customerName} cancelled ${req.serviceTitle}.`);
        }
    };

    const handleProposeAlternative = (req) => {
        const proposedDate = altDateDrafts[req.id];
        const proposedTime = altTimeDrafts[req.id];
        if (!proposedDate || !proposedTime) {
            toast.error('Set both alternative date and time.');
            return;
        }

        dispatch(updateRequestStatus({
            id: req.id,
            status: 'pending',
            booking: { proposedDate, proposedTime },
        }));

        dispatch(addRequestMessage({
            id: req.id,
            message: {
                id: generateId(),
                senderId: user.id,
                senderName: user.name,
                text: `I can do ${proposedDate} at ${proposedTime}. Please confirm if that works.`,
                createdAt: new Date().toISOString(),
            },
        }));

        notifyUser(req.customerId, 'Alternative Time Proposed', `${req.providerName} proposed a new schedule for ${req.serviceTitle}.`);
        toast.success('Alternative booking time proposed.');
    };

    const handleDeleteRequest = (id, customerAction = false) => {
        const prompt = customerAction ? 'Cancel this request?' : 'Remove this request?';
        if (!window.confirm(prompt)) return;
        dispatch(deleteRequest(id));
        toast.info(customerAction ? 'Request canceled.' : 'Request removed.');
    };

    const handleSendMessage = (req) => {
        const text = (replyDrafts[req.id] || '').trim();
        if (!text) return;

        dispatch(addRequestMessage({
            id: req.id,
            message: {
                id: generateId(),
                senderId: user.id,
                senderName: user.name,
                text,
                createdAt: new Date().toISOString(),
            },
        }));

        const otherUserId = req.customerId === user?.id ? req.providerId : req.customerId;
        notifyUser(otherUserId, 'New Message', `${user.name} sent a new message on ${req.serviceTitle}.`);

        setReplyDrafts((prev) => ({ ...prev, [req.id]: '' }));
        toast.success('Message sent.');
    };

    const handleReviewSubmit = (req) => {
        const rating = Number(ratingDrafts[req.id] || 0);
        const comment = (reviewDrafts[req.id] || '').trim();
        if (rating < 1 || rating > 5 || !comment) {
            toast.error('Provide a rating (1-5) and review comment.');
            return;
        }

        dispatch(addRequestReview({
            id: req.id,
            review: {
                rating,
                comment,
                createdAt: new Date().toISOString(),
                customerId: user.id,
                customerName: user.name,
            },
        }));

        notifyUser(req.providerId, 'New Review', `${user.name} reviewed your service ${req.serviceTitle}.`);
        toast.success('Review submitted.');
    };

    const handleProviderReply = (req) => {
        const text = (providerReplyDrafts[req.id] || '').trim();
        if (!text) return;

        dispatch(addProviderReviewReply({
            id: req.id,
            reply: {
                text,
                createdAt: new Date().toISOString(),
                providerId: user.id,
                providerName: user.name,
            },
        }));

        notifyUser(req.customerId, 'Provider Replied', `${user.name} responded to your review for ${req.serviceTitle}.`);
        toast.success('Review response added.');
    };

    const sortedIncoming = [...incomingRequests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const sortedSent = [...sentRequests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const renderConversation = (req) => {
        const messages = Array.isArray(req.messages) ? req.messages : [];
        const isOpen = openThreadId === req.id;

        return (
            <div className="request-thread-wrap">
                <button className="request-thread-toggle" onClick={() => setOpenThreadId(isOpen ? null : req.id)} type="button">
                    <FaComments /> {isOpen ? 'Hide conversation' : `Open conversation (${messages.length})`}
                </button>

                {isOpen && (
                    <div className="request-thread-box">
                        {messages.length > 0 ? (
                            <div className="request-thread-list">
                                {messages.map((msg) => {
                                    const mine = msg.senderId === user?.id;
                                    return (
                                        <div key={msg.id} className={`request-thread-item${mine ? ' mine' : ''}`}>
                                            <div className="request-thread-meta">
                                                <strong>{mine ? 'You' : msg.senderName}</strong>
                                                <span>{formatDateTime(msg.createdAt)}</span>
                                            </div>
                                            <p>{msg.text}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="request-thread-empty">No messages yet.</p>
                        )}

                        <div className="request-thread-compose">
                            <textarea
                                placeholder="Write an update or question..."
                                value={replyDrafts[req.id] || ''}
                                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))}
                            />
                            <Button variant="primary" style={{ fontSize: 12, padding: '8px 14px' }} onClick={() => handleSendMessage(req)}>
                                <FaPaperPlane /> Send
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderPaymentBlock = (req) => (
        <div className="request-payment-block">
            <p><strong>Invoice:</strong> {req.payment?.invoiceId || 'N/A'}</p>
            <p><strong>Escrow:</strong> {req.payment?.escrowStatus || 'held'}</p>
            <p><strong>Amount:</strong> {formatPrice(req.payment?.amount || req.budget || 0)}</p>
            <p><strong>Platform Fee:</strong> {formatPrice(req.payment?.platformFee || 0)}</p>
            <p><strong>Provider Payout:</strong> {formatPrice(req.payment?.providerPayout || 0)}</p>
        </div>
    );

    const renderReviewBlock = (req, isIncoming) => {
        if (req.review) {
            return (
                <div className="request-review-block">
                    <p><strong>Customer Rating:</strong> {'★'.repeat(req.review.rating)}{'☆'.repeat(5 - req.review.rating)}</p>
                    <p>{req.review.comment}</p>
                    {req.providerReviewReply ? (
                        <p className="provider-review-reply"><strong>Provider Reply:</strong> {req.providerReviewReply.text}</p>
                    ) : (isIncoming && req.status === 'completed') ? (
                        <div className="review-reply-form">
                            <textarea placeholder="Respond to this review..." value={providerReplyDrafts[req.id] || ''} onChange={(e) => setProviderReplyDrafts((p) => ({ ...p, [req.id]: e.target.value }))} />
                            <Button variant="secondary" onClick={() => handleProviderReply(req)}>Reply</Button>
                        </div>
                    ) : null}
                </div>
            );
        }

        if (!isIncoming && req.status === 'completed') {
            return (
                <div className="request-review-form">
                    <label>Rate this provider</label>
                    <select value={ratingDrafts[req.id] || ''} onChange={(e) => setRatingDrafts((p) => ({ ...p, [req.id]: e.target.value }))}>
                        <option value="">Select rating</option>
                        <option value="5">5 - Excellent</option>
                        <option value="4">4 - Great</option>
                        <option value="3">3 - Good</option>
                        <option value="2">2 - Fair</option>
                        <option value="1">1 - Poor</option>
                    </select>
                    <textarea placeholder="Write your review" value={reviewDrafts[req.id] || ''} onChange={(e) => setReviewDrafts((p) => ({ ...p, [req.id]: e.target.value }))} />
                    <Button variant="primary" onClick={() => handleReviewSubmit(req)}>
                        <FaStar /> Submit Review
                    </Button>
                </div>
            );
        }

        return null;
    };

    const renderRequestCard = (req, mode) => {
        const isIncoming = mode === 'incoming';
        const name = isIncoming ? req.customerName : req.providerName;
        const photo = isIncoming ? req.customerPhoto : null;

        return (
            <div key={req.id} className="service-request-card">
                <div className="service-request-header">
                    <div className="service-request-customer">
                        {photo ? (
                            <img src={photo} className="service-request-avatar" alt={name} />
                        ) : (
                            <div className="service-request-initials">{name?.charAt(0)?.toUpperCase()}</div>
                        )}
                        <div className="service-request-customer-info">
                            <h4>{name}</h4>
                            <p>Service: <strong>{req.serviceTitle}</strong></p>
                        </div>
                    </div>
                    <span className={`request-status-badge ${req.status}`}>{req.status}</span>
                </div>

                <div className="service-request-body">
                    <div className="service-request-service-name">{req.serviceTitle}</div>
                    <p className="service-request-message">{req.message}</p>

                    <div className="request-booking-meta">
                        <span><FaCalendarAlt /> Requested: {req.booking?.requestedDate || 'N/A'} {req.booking?.requestedTime || ''}</span>
                        {req.booking?.proposedDate && (
                            <span><FaClock /> Provider proposed: {req.booking.proposedDate} {req.booking.proposedTime}</span>
                        )}
                    </div>

                    {req.budget && (
                        <div className="service-request-budget">
                            <FaDollarSign size={12} />
                            Budget: <strong>{formatPrice(req.budget)}</strong>
                        </div>
                    )}

                    {renderPaymentBlock(req)}
                    {renderReviewBlock(req, isIncoming)}
                </div>

                <div className="service-request-footer">
                    <span className="service-request-date">
                        <FaCalendarAlt style={{ marginRight: 5 }} />
                        {formatDate(req.createdAt)}
                    </span>

                    <div className="service-request-actions">
                        {isIncoming && req.status === 'pending' && (
                            <>
                                <Button variant="primary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'confirmed')}>
                                    <FaCheckCircle /> Confirm
                                </Button>
                                <Button variant="danger" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'declined')}>
                                    <FaBan /> Decline
                                </Button>
                                <div className="alt-time-row">
                                    <input type="date" value={altDateDrafts[req.id] || ''} onChange={(e) => setAltDateDrafts((p) => ({ ...p, [req.id]: e.target.value }))} />
                                    <input type="time" value={altTimeDrafts[req.id] || ''} onChange={(e) => setAltTimeDrafts((p) => ({ ...p, [req.id]: e.target.value }))} />
                                    <Button variant="secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => handleProposeAlternative(req)}>
                                        Propose Time
                                    </Button>
                                </div>
                            </>
                        )}

                        {isIncoming && req.status === 'confirmed' && (
                            <>
                                <Button variant="secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'in_progress')}>
                                    Start Work
                                </Button>
                                <Button variant="secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'cancelled')}>
                                    Cancel & Refund
                                </Button>
                            </>
                        )}

                        {isIncoming && req.status === 'in_progress' && (
                            <Button variant="secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'completed')}>
                                <FaCheckCircle /> Mark Complete
                            </Button>
                        )}

                        {!isIncoming && req.status === 'pending' && (
                            <Button variant="danger" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleDeleteRequest(req.id, true)}>
                                <FaTimesCircle /> Cancel Request
                            </Button>
                        )}

                        {!isIncoming && req.status === 'completed' && !req.review && (
                            <Button variant="primary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => handleRequestStatus(req, 'completed', true)}>
                                <FaCheckCircle /> Confirm & Release Escrow
                            </Button>
                        )}

                        <Button variant="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => navigate(`/services/${req.serviceId}`)}>
                            View Service
                        </Button>
                    </div>
                </div>

                {renderConversation(req)}
            </div>
        );
    };

    return (
        <div className="my-services-page container">
            <div className="services-banner" style={{ marginTop: 12 }}>
                <div className="services-banner-inner">
                    <div className="services-banner-text">
                        <h1><FaTools className="products-banner-icon" /> Service Operations Hub</h1>
                        <p>Bookings, scheduling, chat, payments, reviews, and notifications in one workspace.</p>
                    </div>
                    <div className="services-banner-actions">
                        <Button variant="primary" onClick={() => navigate('/post-service')}>
                            <FaPlusCircle /> Offer a Service
                        </Button>
                    </div>
                </div>
            </div>

            <div className="my-services-stats">
                <div className="my-services-stat">
                    <div className="my-services-stat-icon"><FaTools /></div>
                    <div><div className="my-services-stat-value">{myServices.length}</div><div className="my-services-stat-label">My Listings</div></div>
                </div>
                <div className="my-services-stat">
                    <div className="my-services-stat-icon"><FaInbox /></div>
                    <div><div className="my-services-stat-value">{incomingRequests.length}</div><div className="my-services-stat-label">Incoming</div></div>
                </div>
                <div className="my-services-stat">
                    <div className="my-services-stat-icon"><FaPaperPlane /></div>
                    <div><div className="my-services-stat-value">{sentRequests.length}</div><div className="my-services-stat-label">My Requests</div></div>
                </div>
                <div className="my-services-stat">
                    <div className="my-services-stat-icon"><FaStar /></div>
                    <div><div className="my-services-stat-value">{providerRating.count ? providerRating.value.toFixed(1) : 'New'}</div><div className="my-services-stat-label">Provider Rating</div></div>
                </div>
                <div className="my-services-stat" style={{ borderColor: unreadCount > 0 ? 'rgba(245,158,11,.5)' : undefined }}>
                    <div className="my-services-stat-icon" style={{ background: 'rgba(245,158,11,.15)', color: 'var(--accent)' }}><FaBell /></div>
                    <div><div className="my-services-stat-value">{unreadCount}</div><div className="my-services-stat-label">Unread Alerts</div></div>
                </div>
            </div>

            <div className="notification-panel">
                <div className="notification-header-row">
                    <h4><FaBell /> Notifications</h4>
                    <Button variant="secondary" onClick={() => dispatch(markAllNotificationsRead(user?.id))}>Mark all read</Button>
                </div>
                <div className="notification-preferences">
                    <label className="checkbox-inline"><input type="checkbox" checked={notificationPrefs.inApp} onChange={(e) => dispatch(setNotificationPreferences({ userId: user?.id, preferences: { inApp: e.target.checked } }))} /> In-app</label>
                    <label className="checkbox-inline"><input type="checkbox" checked={notificationPrefs.email} onChange={(e) => dispatch(setNotificationPreferences({ userId: user?.id, preferences: { email: e.target.checked } }))} /> Email (simulated)</label>
                    <label className="checkbox-inline"><input type="checkbox" checked={notificationPrefs.push} onChange={(e) => dispatch(setNotificationPreferences({ userId: user?.id, preferences: { push: e.target.checked } }))} /> Push (simulated)</label>
                </div>
                <div className="notification-list">
                    {notifications.slice(0, 5).map((n) => (
                        <button key={n.id} type="button" className={`notification-item${n.read ? '' : ' unread'}`} onClick={() => dispatch(markNotificationRead(n.id))}>
                            <strong>{n.title}</strong>
                            <span>{n.message}</span>
                            <small>{formatDateTime(n.createdAt)}</small>
                        </button>
                    ))}
                    {!notifications.length && <p className="request-thread-empty">No notifications yet.</p>}
                </div>
            </div>

            <div className="my-services-tabs">
                {canManageListings && (
                    <button className={`ms-tab-btn${activeTab === 'listings' ? ' active' : ''}`} onClick={() => setActiveTab('listings')}>
                        <FaTools /> My Listings {myServices.length > 0 && <span className="ms-tab-badge">{myServices.length}</span>}
                    </button>
                )}
                {canManageListings && (
                    <button className={`ms-tab-btn${activeTab === 'incoming' ? ' active' : ''}`} onClick={() => setActiveTab('incoming')}>
                        <FaInbox /> Incoming {incomingPendingCount > 0 && <span className="ms-tab-badge">{incomingPendingCount}</span>}
                    </button>
                )}
                <button className={`ms-tab-btn${activeTab === 'sent' ? ' active' : ''}`} onClick={() => setActiveTab('sent')}>
                    <FaPaperPlane /> My Requests {sentRequests.length > 0 && <span className="ms-tab-badge">{sentRequests.length}</span>}
                </button>
            </div>

            {activeTab === 'listings' && canManageListings && (
                myServices.length === 0 ? (
                    <div className="services-empty">
                        <div className="services-empty-icon">Service</div>
                        <h3>No services yet</h3>
                        <p>Post your first service and start receiving bookings.</p>
                        <Button variant="primary" onClick={() => navigate('/post-service')}><FaPlusCircle /> Post a Service</Button>
                    </div>
                ) : (
                    myServices.map((svc) => (
                        <div key={svc.id} className="my-service-item">
                            <div className="my-service-thumb">
                                {svc.images?.[0] ? <img src={svc.images[0]} alt={svc.title} /> : <div className="my-service-thumb-placeholder"><FaTools /></div>}
                            </div>
                            <div className="my-service-info">
                                <p className="my-service-title">{svc.title}</p>
                                <div className="my-service-meta">
                                    <span>{svc.category}</span><span>•</span><span>{formatPrice(svc.price || 0)}</span><span>•</span><span>{svc.location || 'Remote'}</span>
                                </div>
                            </div>
                            <div className="my-service-actions">
                                <Button variant="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => navigate(`/services/${svc.id}`)}>View</Button>
                                <Button variant="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => navigate(`/post-service?edit=${svc.id}`)}><FaEdit /> Edit</Button>
                                <Button variant="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => handleToggle(svc.id)}>{svc.status === 'active' ? <FaPause /> : <FaPlay />}</Button>
                                <Button variant="danger" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => handleDelete(svc.id)}><FaTrash /></Button>
                            </div>
                        </div>
                    ))
                )
            )}

            {activeTab === 'incoming' && canManageListings && (sortedIncoming.length === 0 ? (
                <div className="services-empty"><div className="services-empty-icon">Inbox</div><h3>No incoming requests</h3><p>Customer bookings will appear here.</p></div>
            ) : sortedIncoming.map((req) => renderRequestCard(req, 'incoming')))}

            {activeTab === 'sent' && (sortedSent.length === 0 ? (
                <div className="services-empty">
                    <div className="services-empty-icon">Shop</div>
                    <h3>No service requests yet</h3>
                    <p>Explore the marketplace and request services from providers.</p>
                    <Button variant="primary" onClick={() => navigate('/services')}>Browse Services</Button>
                </div>
            ) : sortedSent.map((req) => renderRequestCard(req, 'sent')))}
        </div>
    );
};

export default MyServicesPage;
