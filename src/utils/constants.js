export const USER_ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
};

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Books',
  'Clothing',
  'Furniture',
  'Sports',
  'Other',
];

export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const SERVICE_CATEGORIES = [
  'All',
  'Graphic Design',
  'Web Development',
  'Writing & Translation',
  'Video & Animation',
  'Food & Catering',
  'Music & Audio',
  'Photography',
  'Marketing',
  'Business',
  'Lifestyle',
  'Other',
];

export const SERVICE_PRICE_TYPES = [
  { value: 'fixed', label: 'Fixed Price' },
  { value: 'hourly', label: 'Per Hour' },
  { value: 'starting_at', label: 'Starting At' },
  { value: 'custom_quote', label: 'Custom Quote' },
];

export const SERVICE_SUBCATEGORIES = {
  'Graphic Design': ['Logo Design', 'Brand Identity', 'Social Media', 'Print Design', 'UI Assets'],
  'Web Development': ['Landing Pages', 'E-commerce', 'Frontend', 'Backend API', 'Bug Fixes'],
  'Writing & Translation': ['Copywriting', 'Proofreading', 'Technical Writing', 'Translation', 'Resume Writing'],
  'Video & Animation': ['Video Editing', '2D Animation', 'Motion Graphics', 'Reels', 'Explainer Videos'],
  'Food & Catering': ['Meal Prep', 'Event Catering', 'Baked Goods', 'Private Chef', 'Delivery'],
  'Music & Audio': ['Voice Over', 'Podcast Editing', 'Mixing', 'Mastering', 'Jingles'],
  Photography: ['Portraits', 'Events', 'Product Photos', 'Retouching', 'Drone Shots'],
  Marketing: ['SEO', 'Ads Management', 'Email Campaigns', 'Content Strategy', 'Brand Marketing'],
  Business: ['Virtual Assistant', 'Data Entry', 'Business Plans', 'Consulting', 'Lead Generation'],
  Lifestyle: ['Fitness Coaching', 'Tutoring', 'Career Coaching', 'Travel Planning', 'Wellness'],
  Other: ['Custom Service'],
};

export const BOOKING_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DECLINED: 'declined',
};

export const PAYMENT_GATEWAYS = ['MoMo', 'Card', 'Pay on Delivery'];
export const PLATFORM_COMMISSION_RATE = 0.1;
