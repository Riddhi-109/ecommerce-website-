const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, '../public')));
// Serve static files from the src folder for CSS/JS
app.use('/src', express.static(path.join(__dirname, '../src')));

const products = [
  {
    _id: '1',
    name: 'iPhone 15 Pro',
    description: 'The ultimate iPhone experience with titanium design and powerful A17 Pro chip.',
    category: 'smartphones',
    brand: 'apple',
    price: 999,
    stock: 45,
    rating: 4.8,
    isFeatured: true,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop', 
      alt: 'iPhone 15 Pro' 
    }]
  },
  {
    _id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Revolutionary smartphone with AI features and advanced S Pen functionality.',
    category: 'smartphones',
    brand: 'samsung',
    price: 1199,
    stock: 32,
    rating: 4.7,
    isFeatured: true,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=400&fit=crop', 
      alt: 'Samsung Galaxy S24 Ultra' 
    }]
  },
  {
    _id: '3',
    name: 'MacBook Pro 16 inch',
    description: 'Supercharged by M3 Pro chip for exceptional performance in professional workflows.',
    category: 'laptops',
    brand: 'apple',
    price: 2399,
    stock: 18,
    rating: 4.9,
    isFeatured: true,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop', 
      alt: 'MacBook Pro 16 inch' 
    }]
  },
  {
    _id: '4',
    name: 'AirPods Pro',
    description: 'Advanced Active Noise Cancellation and immersive Spatial Audio experience.',
    category: 'accessories',
    brand: 'apple',
    price: 249,
    stock: 120,
    rating: 4.8,
    isFeatured: true,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400&h=400&fit=crop', 
      alt: 'AirPods Pro' 
    }]
  },
  {
    _id: '5',
    name: 'Samsung Galaxy Watch',
    description: 'Advanced smartwatch with health monitoring and premium design.',
    category: 'accessories',
    brand: 'samsung',
    price: 299,
    stock: 75,
    rating: 4.5,
    isFeatured: false,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=400&h=400&fit=crop', 
      alt: 'Samsung Galaxy Watch' 
    }]
  },
  {
    _id: '6',
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise cancellation with exceptional sound quality.',
    category: 'accessories',
    brand: 'sony',
    price: 399,
    stock: 50,
    rating: 4.7,
    isFeatured: false,
    images: [{ 
      url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', 
      alt: 'Sony Headphones' 
    }]
  }
];

// API Routes
app.get('/api', (req, res) => {
  res.json({ message: 'Electronics Store API is working!' });
});

app.get('/api/products', (req, res) => {
  res.json({
    success: true,
    data: { products }
  });
});

app.get('/api/products/featured', (req, res) => {
  const featured = products.filter(p => p.isFeatured);
  res.json({
    success: true,
    data: { products: featured }
  });
});

// Serve the main page for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log('🚀 Server running on port ' + PORT);
  console.log('📱 Your website: http://localhost:5000');
  console.log('🔗 API: http://localhost:5000/api');
  console.log('🛍️ Products: http://localhost:5000/api/products');
});