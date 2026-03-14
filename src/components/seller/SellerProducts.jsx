import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { deleteProduct } from '../../redux/slices/productSlice';
import { useAuth } from '../../hooks/useAuth';
import { formatPrice } from '../../utils/helpers';
import Button from '../common/Button';
import Card from '../common/Card';
import Modal from '../common/Modal';
import ProductForm from '../product/ProductForm';
import './Seller.css';

const SellerProducts = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const allProducts = useSelector((state) => state.products.products);
  const myProducts = allProducts.filter((p) => p.sellerId === user.id);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this product?')) {
      dispatch(deleteProduct(id));
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="seller-products">
      <div className="seller-section-header">
        <h2>My Products</h2>
        <Button variant="primary" onClick={handleAdd}>
          <FaPlus /> Add Product
        </Button>
      </div>

      {myProducts.length === 0 ? (
        <Card className="empty-section">
          <p>You haven't listed any products yet.</p>
          <Button variant="primary" onClick={handleAdd}>
            <FaPlus /> Add Your First Product
          </Button>
        </Card>
      ) : (
        <div className="seller-product-list">
          {myProducts.map((product) => (
            <Card key={product.id} className="seller-product-item">
              <img
                src={product.image || 'https://via.placeholder.com/80'}
                alt={product.name}
              />
              <div className="seller-product-info">
                <h3>{product.name}</h3>
                <p>{product.category}</p>
                <p className="seller-product-price">{formatPrice(product.price)}</p>
                <p>Stock: {product.stock}</p>
              </div>
              <div className="seller-product-actions">
                <Button variant="secondary" onClick={() => handleEdit(product)}>
                  <FaEdit /> Edit
                </Button>
                <Button variant="danger" onClick={() => handleDelete(product.id)}>
                  <FaTrash /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        <ProductForm key={editingProduct?.id || 'new'} product={editingProduct} onClose={handleClose} />
      </Modal>
    </div>
  );
};

export default SellerProducts;
