import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFilter, FaSortAmountDown, FaTimes, FaTag, FaStar, FaBoxOpen } from 'react-icons/fa';
import { setFilters } from '../redux/slices/productSlice';
import { PRODUCT_CATEGORIES } from '../utils/constants';
import ProductList from '../components/product/ProductList';
import './Pages.css';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

const CATEGORY_ICONS = {
  Electronics: '💻', Books: '📚', Clothing: '👕', Sports: '⚽',
  'Home & Garden': '🏡', Toys: '🧸', Vehicles: '🚗', Other: '📦',
};

const ProductsPage = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const filters = useSelector((state) => state.products.filters);

  useEffect(() => {
    const category = searchParams.get('category') || '';
    if (category) dispatch(setFilters({ category }));
  }, [searchParams, dispatch]);

  const handleClearFilters = () => {
    dispatch(setFilters({ category: '', search: '', minPrice: 0, maxPrice: 10000, sortBy: 'newest', condition: '' }));
  };

  const hasActiveFilters = filters.category || filters.search || filters.condition || filters.maxPrice < 10000;

  const activeFilterCount = [
    filters.category, filters.search, filters.condition, filters.maxPrice < 10000
  ].filter(Boolean).length;

  return (
    <div className="products-page-wrapper">
      {/* Page Banner */}
      <div className="products-banner">
        <div className="container products-banner-inner">
          <div className="products-banner-text">
            <h1>
              <FaBoxOpen className="products-banner-icon" />
              Browse Products
            </h1>
            <p>Discover great deals from students in your community</p>
          </div>
          {hasActiveFilters && (
            <div className="active-filters-badge">
              <span>{activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active</span>
              <button className="clear-filters-btn" onClick={handleClearFilters}>
                <FaTimes /> Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="category-pills-bar">
        <div className="container category-pills-inner">
          <button
            className={`cat-pill ${!filters.category ? 'cat-pill-active' : ''}`}
            onClick={() => dispatch(setFilters({ category: '' }))}
          >
            🌐 All
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`cat-pill ${filters.category === cat ? 'cat-pill-active' : ''}`}
              onClick={() => dispatch(setFilters({ category: cat }))}
            >
              {CATEGORY_ICONS[cat] || '📦'} {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="container products-content">
        {/* Filters bar */}
        <div className="filters-bar">
          {/* Search */}
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search products, categories..."
              value={filters.search}
              onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
            />
            {filters.search && (
              <button className="search-clear-btn" onClick={() => dispatch(setFilters({ search: '' }))}>
                <FaTimes />
              </button>
            )}
          </div>

          <div className="filters-row">
            {/* Condition */}
            <div className="filter-select-wrap">
              <FaStar className="filter-select-icon" />
              <select value={filters.condition} onChange={(e) => dispatch(setFilters({ condition: e.target.value }))}>
                <option value="">Any Condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="filter-select-wrap">
              <FaSortAmountDown className="filter-select-icon" />
              <select value={filters.sortBy} onChange={(e) => dispatch(setFilters({ sortBy: e.target.value }))}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-asc">Price ↑ Low to High</option>
                <option value="price-desc">Price ↓ High to Low</option>
              </select>
            </div>

            {/* Max price */}
            <div className="filter-price-wrap">
              <FaTag className="filter-select-icon" />
              <input
                type="number"
                placeholder="Max price"
                value={filters.maxPrice >= 10000 ? '' : filters.maxPrice}
                onChange={(e) => dispatch(setFilters({ maxPrice: e.target.value ? Number(e.target.value) : 10000 }))}
                className="price-input"
              />
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="filter-chips">
            {filters.search && (
              <span className="filter-chip">
                Search: "{filters.search}"
                <button onClick={() => dispatch(setFilters({ search: '' }))}><FaTimes /></button>
              </span>
            )}
            {filters.category && (
              <span className="filter-chip">
                {CATEGORY_ICONS[filters.category] || '📦'} {filters.category}
                <button onClick={() => dispatch(setFilters({ category: '' }))}><FaTimes /></button>
              </span>
            )}
            {filters.condition && (
              <span className="filter-chip">
                ⭐ {filters.condition}
                <button onClick={() => dispatch(setFilters({ condition: '' }))}><FaTimes /></button>
              </span>
            )}
            {filters.maxPrice < 10000 && (
              <span className="filter-chip">
                Max ${filters.maxPrice}
                <button onClick={() => dispatch(setFilters({ maxPrice: 10000 }))}><FaTimes /></button>
              </span>
            )}
          </div>
        )}

        <ProductList />
      </div>
    </div>
  );
};

export default ProductsPage;
