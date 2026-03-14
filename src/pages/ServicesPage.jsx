import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { FaTools, FaSearch, FaPlusCircle, FaMapMarkerAlt, FaCrosshairs, FaBolt } from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import ServiceCard from '../components/services/ServiceCard';
import { SERVICE_CATEGORIES } from '../utils/constants';
import { averageRating } from '../utils/helpers';
import '../components/services/Service.css';

const PAGE_SIZE = 9;

const ServicesPage = () => {
    const allServices = useSelector((s) => s.services.services);
    const allRequests = useSelector((s) => s.serviceRequests.requests);
    const { isAuthenticated } = useAuth();

    const [searchParams, setSearchParams] = useSearchParams();
    const providerFilter = searchParams.get('provider');

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [locationFilter, setLocationFilter] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minRating, setMinRating] = useState('0');
    const [availabilityFilter, setAvailabilityFilter] = useState('');
    const [onlyFeatured, setOnlyFeatured] = useState(false);
    const [sortBy, setSortBy] = useState('relevance');
    const [page, setPage] = useState(1);

    const ratingsByService = useMemo(() => {
        const grouped = allServices.reduce((acc, svc) => {
            const requests = allRequests.filter((r) => r.serviceId === svc.id);
            acc[svc.id] = averageRating(requests);
            return acc;
        }, {});
        return grouped;
    }, [allServices, allRequests]);

    const enrichedServices = useMemo(
        () => allServices.map((svc) => {
            const stats = ratingsByService[svc.id] || { value: 0, count: 0 };
            return { ...svc, ratingAvg: stats.value, ratingCount: stats.count };
        }),
        [allServices, ratingsByService]
    );

    const filtered = useMemo(() => {
        let list = enrichedServices.filter((s) => s.status === 'active');

        if (providerFilter) list = list.filter((s) => s.providerId === providerFilter);
        if (category !== 'All') list = list.filter((s) => s.category === category);
        if (onlyFeatured) list = list.filter((s) => s.featured);

        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(
                (s) =>
                    s.title.toLowerCase().includes(q) ||
                    s.description?.toLowerCase().includes(q) ||
                    s.subcategory?.toLowerCase().includes(q) ||
                    s.tags?.some((t) => t.toLowerCase().includes(q)) ||
                    s.providerName?.toLowerCase().includes(q)
            );
        }

        if (locationFilter.trim()) {
            const q = locationFilter.toLowerCase();
            list = list.filter((s) => (s.location || '').toLowerCase().includes(q));
        }

        if (availabilityFilter) {
            list = list.filter((s) => (s.availability || []).includes(availabilityFilter));
        }

        if (minPrice) list = list.filter((s) => Number(s.price || 0) >= Number(minPrice));
        if (maxPrice) list = list.filter((s) => Number(s.price || 0) <= Number(maxPrice));
        if (minRating) list = list.filter((s) => Number(s.ratingAvg || 0) >= Number(minRating));

        switch (sortBy) {
            case 'price_asc':
                return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
            case 'price_desc':
                return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
            case 'highest_rated':
                return [...list].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0));
            case 'newest':
                return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            case 'relevance':
            default:
                return [...list].sort((a, b) => {
                    const aq = search ? (a.title.toLowerCase().includes(search.toLowerCase()) ? 2 : 0) : 0;
                    const bq = search ? (b.title.toLowerCase().includes(search.toLowerCase()) ? 2 : 0) : 0;
                    const ar = a.ratingAvg || 0;
                    const br = b.ratingAvg || 0;
                    return (bq + br) - (aq + ar);
                });
        }
    }, [
        enrichedServices,
        providerFilter,
        category,
        onlyFeatured,
        search,
        locationFilter,
        availabilityFilter,
        minPrice,
        maxPrice,
        minRating,
        sortBy,
    ]);

    const featuredServices = filtered.filter((s) => s.featured).slice(0, 3);
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const useCurrentLocationHint = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            () => {
                setLocationFilter('near me');
            },
            () => {
                // ignore
            }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('All');
        setLocationFilter('');
        setMinPrice('');
        setMaxPrice('');
        setMinRating('0');
        setAvailabilityFilter('');
        setOnlyFeatured(false);
        setSortBy('relevance');
        setPage(1);
    };

    return (
        <div className="services-page container">
            <div className="services-banner">
                <div className="services-banner-inner">
                    <div className="services-banner-text">
                        <h1><FaTools className="products-banner-icon" /> Services Marketplace</h1>
                        <p>Discover verified providers, compare offers, and book with secure escrow-style workflows.</p>
                    </div>
                    <div className="services-banner-actions">
                        <div className="services-search-bar">
                            <FaSearch size={14} />
                            <input
                                placeholder="Search services, tags, providers..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            />
                        </div>
                        {isAuthenticated && (
                            <Link to="/my-services" className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }}>
                                My Service Requests
                            </Link>
                        )}
                        {isAuthenticated && (
                            <Link to="/post-service" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                                <FaPlusCircle /> Offer a Service
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="service-filters-panel">
                <div className="service-filters-row">
                    <div className="service-filter-field">
                        <label>Category</label>
                        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
                            {SERVICE_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div className="service-filter-field">
                        <label>Location</label>
                        <div className="location-input-wrap">
                            <FaMapMarkerAlt />
                            <input
                                value={locationFilter}
                                onChange={(e) => { setLocationFilter(e.target.value); setPage(1); }}
                                placeholder="City or area"
                            />
                            <button type="button" className="geo-btn" onClick={useCurrentLocationHint} title="Use current location">
                                <FaCrosshairs />
                            </button>
                        </div>
                    </div>
                    <div className="service-filter-field">
                        <label>Availability</label>
                        <select value={availabilityFilter} onChange={(e) => { setAvailabilityFilter(e.target.value); setPage(1); }}>
                            <option value="">Any day</option>
                            <option value="Mon">Monday</option>
                            <option value="Tue">Tuesday</option>
                            <option value="Wed">Wednesday</option>
                            <option value="Thu">Thursday</option>
                            <option value="Fri">Friday</option>
                            <option value="Sat">Saturday</option>
                            <option value="Sun">Sunday</option>
                        </select>
                    </div>
                </div>

                <div className="service-filters-row">
                    <div className="service-filter-field price-range">
                        <label>Price Range</label>
                        <div className="price-range-inputs">
                            <input type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} />
                            <span>to</span>
                            <input type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} />
                        </div>
                    </div>
                    <div className="service-filter-field">
                        <label>Minimum Rating</label>
                        <select value={minRating} onChange={(e) => { setMinRating(e.target.value); setPage(1); }}>
                            <option value="0">All ratings</option>
                            <option value="3">3★ and above</option>
                            <option value="4">4★ and above</option>
                            <option value="4.5">4.5★ and above</option>
                        </select>
                    </div>
                    <div className="service-filter-field">
                        <label>Sort By</label>
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="relevance">Relevance</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="highest_rated">Highest Rated</option>
                            <option value="newest">Newest</option>
                        </select>
                    </div>
                </div>

                <div className="service-filters-actions">
                    <label className="checkbox-inline">
                        <input
                            type="checkbox"
                            checked={onlyFeatured}
                            onChange={(e) => { setOnlyFeatured(e.target.checked); setPage(1); }}
                        />
                        Featured only
                    </label>
                    <button className="btn btn-secondary" type="button" onClick={clearFilters}>Clear filters</button>
                </div>
            </div>

            {featuredServices.length > 0 && !onlyFeatured && (
                <section className="featured-services-block">
                    <h3><FaBolt /> Featured Services</h3>
                    <div className="featured-services-grid">
                        {featuredServices.map((svc) => <ServiceCard key={`featured-${svc.id}`} service={svc} />)}
                    </div>
                </section>
            )}

            <div className="services-sort-row">
                <span className="services-count">{filtered.length} service{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {providerFilter && (
                <div style={{ margin: '6px 0 18px' }}>
                    <button
                        className="svc-cat-pill active"
                        onClick={() => {
                            const next = new URLSearchParams(searchParams);
                            next.delete('provider');
                            setSearchParams(next);
                        }}
                    >
                        Provider filter active • Clear filter
                    </button>
                </div>
            )}

            {paged.length > 0 ? (
                <>
                    <div className="services-grid">
                        {paged.map((svc) => <ServiceCard key={svc.id} service={svc} />)}
                    </div>

                    <div className="services-pagination">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page <= 1}
                        >
                            Previous
                        </button>
                        <span>Page {page} of {totalPages}</span>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages}
                        >
                            Next
                        </button>
                    </div>
                </>
            ) : (
                <div className="services-empty">
                    <div className="services-empty-icon">🔧</div>
                    <h3>No services found</h3>
                    <p>Try adjusting your filters, location, or search term.</p>
                    {isAuthenticated && (
                        <Link to="/post-service" className="btn btn-primary">
                            <FaPlusCircle /> Post a Service
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
};

export default ServicesPage;
