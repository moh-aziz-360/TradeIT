import React from 'react';
import { Link } from 'react-router-dom';
import { FaClock, FaTools, FaMapMarkerAlt, FaStar, FaBolt } from 'react-icons/fa';
import { formatPrice } from '../../utils/helpers';
import './Service.css';

const PRICE_LABEL = { fixed: '', hourly: '/hr', starting_at: 'From ', custom_quote: 'Quote ' };

const ServiceCard = ({ service }) => {
    const {
        id,
        title,
        category,
        subcategory,
        price,
        priceType,
        deliveryTime,
        images,
        providerName,
        providerPhoto,
        tags,
        status,
        featured,
        location,
        ratingAvg,
        ratingCount,
    } = service;

    return (
        <Link to={`/services/${id}`} className="service-card">
            <div className="service-card-image">
                {images?.[0] ? (
                    <img src={images[0]} alt={title} />
                ) : (
                    <div className="service-card-placeholder">
                        <FaTools />
                    </div>
                )}

                <span className="service-category-pill">{category}</span>
                {featured && (
                    <span className="service-featured-pill">
                        <FaBolt /> Featured
                    </span>
                )}
                {status === 'paused' && (
                    <span className="service-status-badge paused">Paused</span>
                )}
            </div>

            <div className="service-card-body">
                <div className="service-provider-row">
                    {providerPhoto ? (
                        <img src={providerPhoto} className="service-provider-avatar" alt={providerName} />
                    ) : (
                        <span className="service-provider-initials">{providerName?.charAt(0)?.toUpperCase()}</span>
                    )}
                    <span className="service-provider-name">{providerName}</span>
                </div>

                <h3 className="service-card-title">{title}</h3>

                <div className="service-card-submeta">
                    {subcategory && <span>{subcategory}</span>}
                    {location && (
                        <span className="service-card-location">
                            <FaMapMarkerAlt size={11} /> {location}
                        </span>
                    )}
                </div>

                <div className="service-rating-row">
                    <FaStar className="star" />
                    <span>{ratingCount > 0 ? ratingAvg.toFixed(1) : 'New'}</span>
                    {ratingCount > 0 && <span className="muted">({ratingCount})</span>}
                </div>

                {tags?.length > 0 && (
                    <div className="service-tags">
                        {tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="service-tag">{tag}</span>
                        ))}
                    </div>
                )}
            </div>

            <div className="service-card-footer">
                <div className="service-delivery">
                    <FaClock size={11} /> {deliveryTime || 'Flexible'}
                </div>
                <div className="service-price">
                    <span className="service-price-type">{PRICE_LABEL[priceType] ?? ''}</span>
                    <span className="service-price-value">
                        {priceType === 'custom_quote' ? 'Custom' : formatPrice(price || 0)}
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default ServiceCard;
