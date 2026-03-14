import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
    FaArrowLeft, FaClock, FaRedoAlt, FaCheckCircle, FaTools,
    FaCalendarAlt, FaDollarSign, FaPaperPlane, FaTimes, FaStar, FaShieldAlt,
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { createRequest } from '../redux/slices/serviceRequestSlice';
import { addNotification } from '../redux/slices/notificationSlice';
import { generateId, formatDate, formatPrice, averageRating } from '../utils/helpers';
import { PLATFORM_COMMISSION_RATE, PAYMENT_GATEWAYS } from '../utils/constants';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
import '../components/services/Service.css';

const PRICE_LABEL = { fixed: 'Fixed price', hourly: 'Per hour', starting_at: 'Starting at', custom_quote: 'Custom quote' };

const ServiceDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isAuthenticated, user } = useAuth();

    const service = useSelector((s) => s.services.services.find((sv) => sv.id === id));
    const allRequests = useSelector((s) => s.serviceRequests.requests);

    const existingRequest = useMemo(() =>
        allRequests.find((r) => r.serviceId === id && r.customerId === user?.id && r.status !== 'declined' && r.status !== 'cancelled')
        , [allRequests, id, user?.id]);

    const ratingSummary = useMemo(() => {
        const serviceRequests = allRequests.filter((r) => r.serviceId === id);
        return averageRating(serviceRequests);
    }, [allRequests, id]);

    const [activeImage, setActiveImage] = useState(0);
    const [showForm, setShowForm] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const { register, handleSubmit, formState: { errors }, reset } = useForm();

    if (!service) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
                <FaTools size={64} color="var(--text-faint)" />
                <h2 style={{ fontFamily: 'var(--serif)', marginTop: 20 }}>Service not found</h2>
                <Button variant="primary" onClick={() => navigate('/services')}>Browse Services</Button>
            </div>
        );
    }

    const {
        title, category, subcategory, description, price, priceType, deliveryTime, revisions,
        images, tags, providerName, providerPhoto, providerId, createdAt, location, availability,
        cancellationPolicy,
    } = service;

    const isOwnService = user?.id === providerId;

    const onRequest = (data) => {
        if (!isAuthenticated) { navigate('/login'); return; }

        const quotedPrice = priceType === 'custom_quote' ? Number(data.budget || 0) : Number(price || 0);
        if (priceType === 'custom_quote' && !quotedPrice) {
            toast.error('Please provide your budget for custom quote services.');
            return;
        }

        const now = new Date().toISOString();
        const commission = quotedPrice * PLATFORM_COMMISSION_RATE;
        const payout = quotedPrice - commission;
        const isPayOnDelivery = data.gateway === 'Pay on Delivery';

        const req = {
            id: generateId(),
            serviceId: id,
            serviceTitle: title,
            providerId,
            providerName,
            customerId: user.id,
            customerName: user.name,
            customerPhoto: user.photoURL || null,
            message: data.message,
            budget: data.budget ? parseFloat(data.budget) : null,
            status: 'pending',
            createdAt: now,
            booking: {
                requestedDate: data.requestedDate,
                requestedTime: data.requestedTime,
                proposedDate: null,
                proposedTime: null,
                requirements: data.requirements || '',
            },
            payment: {
                gateway: data.gateway,
                amount: quotedPrice,
                escrowStatus: isPayOnDelivery ? 'pending_collection' : 'held',
                commissionRate: PLATFORM_COMMISSION_RATE,
                platformFee: commission,
                providerPayout: payout,
                currency: 'GHS',
                invoiceId: `INV-${Date.now().toString().slice(-8)}`,
                receiptIssued: false,
                refunded: false,
            },
            messages: [
                {
                    id: generateId(),
                    senderId: user.id,
                    senderName: user.name,
                    text: data.message,
                    createdAt: now,
                },
            ],
            review: null,
            providerReviewReply: null,
        };

        dispatch(createRequest(req));
        dispatch(addNotification({
            userId: providerId,
            type: 'booking_request',
            title: 'New Booking Request',
            message: `${user.name} requested ${title}`,
            link: '/my-services',
        }));

        toast.success(isPayOnDelivery
            ? 'Booking request submitted. Payment will be collected on delivery.'
            : 'Booking request submitted and payment held in escrow.');
        reset();
        setSubmitted(true);
        setShowForm(false);
    };

    return (
        <div className="service-detail-page container">
            <Button variant="secondary" onClick={() => navigate(-1)} style={{ marginBottom: 8 }}>
                <FaArrowLeft /> Back
            </Button>

            <div className="service-detail-layout">
                <div className="service-detail-main">
                    <div className="service-detail-images">
                        <div className="service-detail-cover">
                            {images?.length > 0 ? (
                                <img src={images[activeImage]} alt={title} />
                            ) : (
                                <div className="service-detail-placeholder"><FaTools /></div>
                            )}
                        </div>
                        {images?.length > 1 && (
                            <div className="service-detail-thumbs">
                                {images.map((src, i) => (
                                    <div key={i} className={`service-detail-thumb${i === activeImage ? ' active' : ''}`} onClick={() => setActiveImage(i)}>
                                        <img src={src} alt={`View ${i + 1}`} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="service-detail-info">
                        <div className="service-detail-meta">
                            <span className="service-detail-cat">{category}</span>
                            {subcategory && <span className="service-tag">{subcategory}</span>}
                            {tags?.map((tag) => <span key={tag} className="service-tag">{tag}</span>)}
                        </div>
                        <h1 className="service-detail-title">{title}</h1>
                        <div className="service-rating-row large">
                            <FaStar className="star" />
                            <span>{ratingSummary.count ? ratingSummary.value.toFixed(1) : 'New provider'}</span>
                            {ratingSummary.count > 0 && <span className="muted">({ratingSummary.count} reviews)</span>}
                        </div>
                        <p className="service-detail-desc">{description}</p>

                        <div className="detail-meta-grid">
                            <div><strong>Location:</strong> {location || 'Remote'}</div>
                            <div><strong>Availability:</strong> {(availability || []).join(', ') || 'Flexible'}</div>
                            <div><strong>Cancellation:</strong> {cancellationPolicy || 'Standard policy applies.'}</div>
                        </div>
                    </div>

                    <div className="service-provider-card">
                        {providerPhoto ? (
                            <img src={providerPhoto} className="service-provider-avatar-lg" alt={providerName} />
                        ) : (
                            <div className="service-provider-initials-lg">{providerName?.charAt(0)?.toUpperCase()}</div>
                        )}
                        <div className="service-provider-info">
                            <h4>{providerName}</h4>
                            <p><FaCalendarAlt style={{ marginRight: 6 }} />Member since {formatDate(createdAt)}</p>
                            {!isOwnService && (
                                <Link to={`/services?provider=${providerId}`} style={{ fontSize: 13, color: 'var(--brand-soft)', fontWeight: 700, marginTop: 6, display: 'inline-block' }}>
                                    View this provider's services
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                <div className="service-detail-sidebar">
                    <div className="service-hire-card">
                        <div className="service-hire-header">
                            <div className="service-hire-price-row">
                                <span className="service-hire-price-type">{PRICE_LABEL[priceType] ?? 'Price'}</span>
                                <span className="service-hire-price-amount">
                                    {priceType === 'custom_quote' ? 'Custom Quote' : formatPrice(price || 0)}
                                </span>
                            </div>

                            <div className="service-hire-features">
                                {deliveryTime && (
                                    <div className="service-hire-feature"><FaClock className="service-hire-feature-icon" /><span>{deliveryTime} delivery</span></div>
                                )}
                                {revisions > 0 && (
                                    <div className="service-hire-feature"><FaRedoAlt className="service-hire-feature-icon" /><span>{revisions} revisions included</span></div>
                                )}
                                <div className="service-hire-feature"><FaShieldAlt className="service-hire-feature-icon" /><span>Escrow payment protection</span></div>
                            </div>
                        </div>

                        <div className="service-hire-body">
                            {isOwnService ? (
                                <Button variant="secondary" style={{ width: '100%' }} onClick={() => navigate(`/post-service?edit=${id}`)}>
                                    Edit This Service
                                </Button>
                            ) : submitted || existingRequest ? (
                                <div className="hire-success-notice">
                                    <div className="hire-success-icon">OK</div>
                                    <h4>Booking Requested</h4>
                                    <p>Your booking is in progress. Track status, chat, payment receipt, and updates in Service Hub.</p>
                                    <Button variant="secondary" style={{ marginTop: 8 }} onClick={() => navigate('/my-services')}>
                                        Open Service Hub
                                    </Button>
                                </div>
                            ) : !showForm ? (
                                isAuthenticated ? (
                                    <Button variant="primary" style={{ width: '100%' }} onClick={() => setShowForm(true)}>
                                        <FaPaperPlane /> Request Booking
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="primary" style={{ width: '100%' }} onClick={() => navigate('/login')}>Login to Request</Button>
                                        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', margin: '10px 0 0' }}>
                                            New here? <Link to="/register" style={{ color: 'var(--brand-soft)', fontWeight: 700 }}>Create account</Link>
                                        </p>
                                    </>
                                )
                            ) : (
                                <>
                                    <div className="service-hire-title-row">
                                        <h4>Booking Request</h4>
                                        <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', padding: 4 }}>
                                            <FaTimes />
                                        </button>
                                    </div>
                                    <form className="hire-form" onSubmit={handleSubmit(onRequest)}>
                                        <div>
                                            <label>Preferred Date *</label>
                                            <input type="date" {...register('requestedDate', { required: 'Date is required' })} className={errors.requestedDate ? 'error' : ''} />
                                            {errors.requestedDate && <span className="error-message">{errors.requestedDate.message}</span>}
                                        </div>
                                        <div>
                                            <label>Preferred Time *</label>
                                            <input type="time" {...register('requestedTime', { required: 'Time is required' })} className={errors.requestedTime ? 'error' : ''} />
                                            {errors.requestedTime && <span className="error-message">{errors.requestedTime.message}</span>}
                                        </div>
                                        <div>
                                            <label>Project Notes *</label>
                                            <textarea placeholder="Scope, requirements, references..." {...register('message', { required: 'Please describe your project' })} className={errors.message ? 'error' : ''} />
                                            {errors.message && <span className="error-message">{errors.message.message}</span>}
                                        </div>
                                        <div>
                                            <label>Detailed Requirements</label>
                                            <textarea placeholder="Milestones, expected outcomes, constraints..." {...register('requirements')} />
                                        </div>
                                        {priceType !== 'fixed' && (
                                            <div>
                                                <label><FaDollarSign size={11} /> Budget {priceType === 'custom_quote' ? '*' : '(optional)'}</label>
                                                <input type="number" min="1" step="0.01" placeholder="e.g. 150" {...register('budget', {
                                                    min: { value: 1, message: 'Budget must be at least GHS 1' },
                                                    required: priceType === 'custom_quote' ? 'Budget is required for custom quote' : false,
                                                })} className={errors.budget ? 'error' : ''} />
                                                {errors.budget && <span className="error-message">{errors.budget.message}</span>}
                                            </div>
                                        )}
                                        <div>
                                            <label>Payment Method *</label>
                                            <select {...register('gateway', { required: true })}>
                                                {PAYMENT_GATEWAYS.map((g) => <option key={g} value={g}>{g}</option>)}
                                            </select>
                                        </div>
                                        <p className="escrow-note">Card and MoMo payments are held in escrow and released after completion. Pay on Delivery is settled on delivery.</p>
                                        <Button type="submit" variant="primary" style={{ width: '100%' }}>
                                            <FaPaperPlane /> Submit Booking Request
                                        </Button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetailPage;
