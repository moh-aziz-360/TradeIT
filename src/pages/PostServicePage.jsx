import React, { useMemo, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
    FaTools, FaImage, FaTimes, FaArrowLeft, FaSave, FaMapMarkerAlt, FaCrosshairs, FaBolt,
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { addService, updateService } from '../redux/slices/serviceSlice';
import { generateId } from '../utils/helpers';
import { SERVICE_CATEGORIES, SERVICE_PRICE_TYPES, SERVICE_SUBCATEGORIES } from '../utils/constants';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';
import '../components/services/Service.css';

const compressImage = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const MAX = 800;
                const scale = Math.min(MAX / img.width, MAX / img.height, 1);
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

const CATEGORIES = SERVICE_CATEGORIES.filter((c) => c !== 'All');
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PostServicePage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');

    const services = useSelector((s) => s.services.services);
    const editService = editId ? services.find((s) => s.id === editId) : null;

    const [images, setImages] = useState(editService?.images || []);
    const [tagInput, setTagInput] = useState(editService?.tags?.join(', ') || '');
    const [availability, setAvailability] = useState(editService?.availability || []);
    const [locationCoords, setLocationCoords] = useState(editService?.locationCoords || null);
    const [submitting, setSubmitting] = useState(false);
    const fileRef = useRef();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        defaultValues: editService
            ? {
                title: editService.title,
                category: editService.category,
                subcategory: editService.subcategory || '',
                description: editService.description,
                price: editService.price,
                priceType: editService.priceType,
                deliveryTime: editService.deliveryTime,
                revisions: editService.revisions,
                location: editService.location || '',
                cancellationPolicy: editService.cancellationPolicy || 'Free cancellation within 24 hours before start time.',
                featured: !!editService.featured,
            }
            : {
                priceType: 'fixed',
                revisions: 1,
                cancellationPolicy: 'Free cancellation within 24 hours before start time.',
                featured: false,
            },
    });

    const selectedCategory = watch('category');
    const selectedPriceType = watch('priceType');

    const subcategories = useMemo(() => (
        SERVICE_SUBCATEGORIES[selectedCategory] || []
    ), [selectedCategory]);

    const handleImageFiles = async (files) => {
        const available = 3 - images.length;
        if (available <= 0) { toast.info('Maximum 3 images allowed'); return; }
        const picked = Array.from(files).slice(0, available);
        try {
            const compressed = await Promise.all(picked.map(compressImage));
            setImages((prev) => [...prev, ...compressed].slice(0, 3));
        } catch {
            toast.error('Failed to process image. Try a smaller file.');
        }
    };

    const removeImage = (idx) => setImages((prev) => prev.filter((_, i) => i !== idx));

    const toggleAvailability = (day) => {
        setAvailability((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]);
    };

    const detectLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported in this browser.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocationCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                toast.success('Location coordinates captured.');
            },
            () => toast.error('Unable to access location.')
        );
    };

    const onSubmit = async (data) => {
        if (!availability.length) {
            toast.error('Select at least one availability day.');
            return;
        }

        setSubmitting(true);
        try {
            const tags = tagInput
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
                .slice(0, 10);

            const service = {
                ...data,
                id: editService?.id || generateId(),
                price: data.priceType === 'custom_quote' ? 0 : parseFloat(data.price || 0),
                revisions: parseInt(data.revisions, 10) || 0,
                featured: !!data.featured,
                tags,
                images,
                availability,
                locationCoords,
                providerId: user.id,
                providerName: user.name,
                providerPhoto: user.photoURL || null,
                status: editService?.status || 'active',
                createdAt: editService?.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            if (editService) {
                dispatch(updateService(service));
                toast.success('Service updated!');
            } else {
                dispatch(addService(service));
                toast.success('Service posted successfully!');
            }
            navigate('/my-services');
        } catch {
            toast.error('Something went wrong. Try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="post-service-page container">
            <Button variant="secondary" onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>
                <FaArrowLeft /> Back
            </Button>

            <div className="post-service-layout">
                <div className="post-service-form-card">
                    <div className="post-service-form-header">
                        <div className="post-service-form-header-icon"><FaTools /></div>
                        <div>
                            <h2>{editService ? 'Edit Service' : 'Post a Service'}</h2>
                            <p>Create a professional listing customers can discover, book, and pay for securely.</p>
                        </div>
                    </div>

                    <form className="post-service-form-body" onSubmit={handleSubmit(onSubmit)}>
                        <div className="ps-field-group">
                            <label className="ps-label">Service Title *</label>
                            <input
                                className={`ps-input${errors.title ? ' error' : ''}`}
                                placeholder="e.g. I will design a professional logo package"
                                {...register('title', {
                                    required: 'Title is required',
                                    minLength: { value: 10, message: 'At least 10 characters' },
                                    maxLength: { value: 120, message: 'Max 120 characters' },
                                })}
                            />
                            {errors.title && <span className="ps-error">{errors.title.message}</span>}
                        </div>

                        <div className="ps-row-3">
                            <div className="ps-field-group">
                                <label className="ps-label">Category *</label>
                                <select className={`ps-input${errors.category ? ' error' : ''}`} {...register('category', { required: 'Please select category' })}>
                                    <option value="">Select category</option>
                                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                                {errors.category && <span className="ps-error">{errors.category.message}</span>}
                            </div>

                            <div className="ps-field-group">
                                <label className="ps-label">Subcategory</label>
                                <select className="ps-input" {...register('subcategory')}>
                                    <option value="">Select subcategory</option>
                                    {subcategories.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>

                            <div className="ps-field-group">
                                <label className="ps-label">Location *</label>
                                <div className="location-input-wrap">
                                    <FaMapMarkerAlt />
                                    <input
                                        className={`ps-input${errors.location ? ' error' : ''}`}
                                        placeholder="City, District"
                                        {...register('location', { required: 'Location is required' })}
                                    />
                                    <button type="button" className="geo-btn" onClick={detectLocation} title="Capture coordinates">
                                        <FaCrosshairs />
                                    </button>
                                </div>
                                {errors.location && <span className="ps-error">{errors.location.message}</span>}
                            </div>
                        </div>

                        <div className="ps-field-group">
                            <label className="ps-label">Description *</label>
                            <textarea
                                className={`ps-textarea${errors.description ? ' error' : ''}`}
                                placeholder="Describe scope, deliverables, and process..."
                                {...register('description', {
                                    required: 'Description is required',
                                    minLength: { value: 30, message: 'At least 30 characters' },
                                })}
                            />
                            {errors.description && <span className="ps-error">{errors.description.message}</span>}
                        </div>

                        <div className="ps-row-3">
                            <div className="ps-field-group">
                                <label className="ps-label">Pricing Type *</label>
                                <select className="ps-input" {...register('priceType', { required: true })}>
                                    {SERVICE_PRICE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                            <div className="ps-field-group">
                                <label className="ps-label">Price (GHS)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className={`ps-input${errors.price ? ' error' : ''}`}
                                    placeholder={selectedPriceType === 'custom_quote' ? '0 for quote-based' : 'e.g. 50'}
                                    disabled={selectedPriceType === 'custom_quote'}
                                    {...register('price', {
                                        min: { value: 0, message: 'Price cannot be negative' },
                                    })}
                                />
                                {errors.price && <span className="ps-error">{errors.price.message}</span>}
                            </div>
                            <div className="ps-field-group">
                                <label className="ps-label">Delivery Time</label>
                                <input className="ps-input" placeholder="e.g. 3 business days" {...register('deliveryTime')} />
                            </div>
                        </div>

                        <div className="ps-row-2">
                            <div className="ps-field-group">
                                <label className="ps-label">Revisions Included</label>
                                <input type="number" min="0" max="99" className="ps-input" {...register('revisions')} />
                            </div>
                            <div className="ps-field-group">
                                <label className="ps-label">Tags (comma separated)</label>
                                <input className="ps-input" placeholder="logo, branding, startup" value={tagInput} onChange={(e) => setTagInput(e.target.value)} />
                            </div>
                        </div>

                        <div className="ps-field-group">
                            <label className="ps-label">Provider Availability *</label>
                            <div className="availability-pills">
                                {WEEK_DAYS.map((day) => (
                                    <button
                                        type="button"
                                        key={day}
                                        className={`svc-cat-pill${availability.includes(day) ? ' active' : ''}`}
                                        onClick={() => toggleAvailability(day)}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="ps-field-group">
                            <label className="ps-label">Cancellation & Rescheduling Policy</label>
                            <textarea className="ps-textarea" rows={3} {...register('cancellationPolicy')} />
                        </div>

                        <div className="ps-field-group">
                            <label className="checkbox-inline">
                                <input type="checkbox" {...register('featured')} />
                                Promote as featured listing (priority discovery)
                            </label>
                        </div>

                        <div className="ps-field-group">
                            <label className="ps-label">Service Images (up to 3)</label>
                            <div className="ps-image-grid">
                                {images.map((src, i) => (
                                    <div key={i} className="ps-image-slot">
                                        <img src={src} alt={`Preview ${i + 1}`} />
                                        <button type="button" className="ps-image-remove" onClick={() => removeImage(i)} title="Remove image">
                                            <FaTimes />
                                        </button>
                                    </div>
                                ))}
                                {images.length < 3 && (
                                    <div className="ps-image-slot" onClick={() => fileRef.current?.click()} title="Add image">
                                        <div className="ps-image-placeholder">
                                            <FaImage size={22} />
                                            <span>Add Image</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                multiple
                                style={{ display: 'none' }}
                                onChange={(e) => { handleImageFiles(e.target.files); e.target.value = ''; }}
                            />
                        </div>

                        <div className="ps-form-actions">
                            <Button type="submit" variant="primary" disabled={submitting}>
                                <FaSave /> {submitting ? 'Saving...' : editService ? 'Update Service' : 'Publish Service'}
                            </Button>
                            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
                        </div>
                    </form>
                </div>

                <aside className="post-service-tips">
                    <h4><FaBolt /> Marketplace Checklist</h4>
                    <ul className="tips-list">
                        <li>Choose precise category/subcategory for better ranking.</li>
                        <li>Use strong tags and location to improve local discovery.</li>
                        <li>Set clear availability for fast booking confirmations.</li>
                        <li>Write transparent cancellation and rescheduling policies.</li>
                        <li>Enable featured placement for premium visibility.</li>
                        <li>Upload portfolio-quality media to increase conversion.</li>
                    </ul>
                </aside>
            </div>
        </div>
    );
};

export default PostServicePage;
