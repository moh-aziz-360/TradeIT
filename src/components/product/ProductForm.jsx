import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addProduct, updateProduct } from '../../redux/slices/productSlice';
import { generateId } from '../../utils/helpers';
import { PRODUCT_CATEGORIES } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import { FaCamera, FaTimes, FaWhatsapp, FaPhone } from 'react-icons/fa';
import Button from '../common/Button';
import './Product.css';

// Compress image to JPEG ≤ ~100 KB so it fits comfortably in localStorage
const compressImage = (dataUrl, maxWidth = 900, quality = 0.7) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = dataUrl;
  });

const ProductForm = ({ product, onClose }) => {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(product?.category || '');
  const [condition, setCondition] = useState(product?.condition || '');
  const [price, setPrice] = useState(product?.price ?? '');
  const [stock, setStock] = useState(product?.stock ?? '');
  const [description, setDesc] = useState(product?.description || '');
  const [phone, setPhone] = useState(product?.sellerPhone || product?.phone || '');
  const [whatsapp, setWhatsapp] = useState(product?.sellerWhatsapp || product?.whatsapp || '');
  const [images, setImages] = useState(
    product?.images || (product?.image ? [product.image] : [])
  );

  const handleImageFile = async (e, slot) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) { toast.error('Image must be under 15 MB'); return; }
    const reader = new FileReader();
    reader.onloadend = async () => {
      const compressed = await compressImage(reader.result);
      setImages(prev => { const next = [...prev]; next[slot] = compressed; return next; });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (slot) => {
    setImages(prev => prev.filter((_, i) => i !== slot));
  };

  const handleSave = () => {
    try {
      // Validation
      if (!name.trim()) { toast.error('Product name is required'); return; }
      if (!category) { toast.error('Please select a category'); return; }
      if (!condition) { toast.error('Please select a condition'); return; }
      if (!price || parseFloat(price) <= 0) { toast.error('Enter a valid price'); return; }
      if (stock === '' || parseInt(stock) < 0) { toast.error('Enter a valid stock quantity'); return; }
      if (!description.trim()) { toast.error('Description is required'); return; }

      const cleanImages = images.filter(Boolean);
      if (!product && cleanImages.length === 0) {
        toast.error('Please upload at least one product image');
        return;
      }

      const finalImages = cleanImages.length > 0
        ? cleanImages
        : (product?.images || (product?.image ? [product.image] : []));

      const productData = {
        name: name.trim(),
        category,
        condition,
        price: parseFloat(price),
        stock: parseInt(stock),
        description: description.trim(),
        phone,
        whatsapp,
        sellerPhone: phone,
        sellerWhatsapp: whatsapp,
        images: finalImages,
        image: finalImages[0] || '',
      };

      if (product) {
        dispatch(updateProduct({
          ...productData,
          id: product.id,
          sellerId: product.sellerId,
          sellerName: product.sellerName,
          createdAt: product.createdAt,
        }));
        toast.success('Product updated!');
      } else {
        dispatch(addProduct({
          ...productData,
          id: generateId(),
          sellerId: user.id,
          sellerName: user.name,
          createdAt: new Date().toISOString(),
        }));
        toast.success('Product listed successfully!');
      }
      onClose();
    } catch (err) {
      toast.error('Something went wrong: ' + (err.message || 'Unknown error'));
    }
  };

  return (
    <div className="product-form">

      {/* ── IMAGE UPLOAD (2 slots) ── */}
      <div className="form-group">
        <label>Product Photos <span className="label-hint">(up to 2 images, max 5 MB each)</span></label>
        <div className="image-upload-grid">
          {[0, 1].map(slot => (
            <div key={slot} className="image-upload-slot">
              {images[slot] ? (
                <div className="image-slot-preview">
                  <img src={images[slot]} alt={`Photo ${slot + 1}`} />
                  <button type="button" className="image-slot-remove" onClick={() => removeImage(slot)}>
                    <FaTimes />
                  </button>
                  {slot === 0 && <span className="image-slot-badge">Main</span>}
                </div>
              ) : (
                <label className="image-slot-empty">
                  <input type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={(e) => handleImageFile(e, slot)} />
                  <FaCamera className="image-slot-icon" />
                  <span>{slot === 0 ? 'Main Photo' : '2nd Photo'}</span>
                  <small>Click to upload</small>
                </label>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── PRODUCT NAME ── */}
      <div className="form-group">
        <label>Product Name</label>
        <input
          type="text"
          placeholder="e.g. iPhone 13 Pro, Chemistry Textbook"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      {/* ── CATEGORY + CONDITION ── */}
      <div className="form-row">
        <div className="form-group">
          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Select Category</option>
            {PRODUCT_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Condition</label>
          <select value={condition} onChange={e => setCondition(e.target.value)}>
            <option value="">Select Condition</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>
        </div>
      </div>

      {/* ── PRICE + STOCK ── */}
      <div className="form-row">
        <div className="form-group">
          <label>Price ($)</label>
          <input type="number" step="0.01" placeholder="0.00"
            value={price} onChange={e => setPrice(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Stock Quantity</label>
          <input type="number" placeholder="1"
            value={stock} onChange={e => setStock(e.target.value)} />
        </div>
      </div>

      {/* ── DESCRIPTION ── */}
      <div className="form-group">
        <label>Description</label>
        <textarea rows="4"
          placeholder="Describe your product — condition details, what's included, pickup/delivery info..."
          value={description}
          onChange={e => setDesc(e.target.value)}
        />
      </div>

      {/* ── CONTACT INFO ── */}
      <div className="contact-info-section">
        <div className="contact-info-heading">
          <FaPhone /> Seller Contact Info
          <span className="label-hint" style={{ fontWeight: 400, marginLeft: 8 }}>(so buyers can reach you)</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label><FaPhone style={{ marginRight: 6, color: '#7c3aed' }} /> Phone Number</label>
            <input type="tel" placeholder="+1 234 567 8900"
              value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="form-group">
            <label><FaWhatsapp style={{ marginRight: 6, color: '#25d366' }} /> WhatsApp Number</label>
            <input type="tel" placeholder="+1 234 567 8900"
              value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
            <small className="field-hint">Leave blank if same as phone</small>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <Button type="button" variant="primary" onClick={handleSave}>
          {product ? '✓ Update Product' : '+ List Product'}
        </Button>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default ProductForm;
