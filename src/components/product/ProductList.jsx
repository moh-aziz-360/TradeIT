import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import ProductCard from './ProductCard';
import './Product.css';

const ProductList = () => {
  const { products, filters } = useSelector((state) => state.products);

  const filteredProducts = useMemo(() => {
    let result = products.filter(product => {
      const matchesCategory = !filters.category || product.category === filters.category;
      const matchesSearch = !filters.search ||
        product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        (product.description || '').toLowerCase().includes(filters.search.toLowerCase());
      const matchesPrice = product.price >= filters.minPrice && product.price <= filters.maxPrice;
      const matchesCondition = !filters.condition || product.condition === filters.condition;
      return matchesCategory && matchesSearch && matchesPrice && matchesCondition;
    });

    if (filters.sortBy === 'price-asc') result = [...result].sort((a, b) => a.price - b.price);
    else if (filters.sortBy === 'price-desc') result = [...result].sort((a, b) => b.price - a.price);
    else if (filters.sortBy === 'newest') result = [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (filters.sortBy === 'oldest') result = [...result].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    return result;
  }, [products, filters]);

  if (filteredProducts.length === 0) {
    return (
      <div className="no-products">
        <span style={{ fontSize: 48 }}>🔍</span>
        <h3>No products found</h3>
        <p>Try adjusting your filters or search terms</p>
      </div>
    );
  }

  return (
    <div>
      <p className="products-result-count">{filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found</p>
      <div className="product-list">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;
