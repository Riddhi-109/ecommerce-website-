const express = require('express'); 
const cors = require('cors'); 
const app = express(); 
app.use(cors()); 
app.use(express.json()); 
 
const products = [ 
  { 
    _id: '1', 
    name: 'iPhone 15 Pro', 
    description: 'The ultimate iPhone experience with titanium design.', 
    category: 'smartphones', 
    brand: 'apple', 
    price: 999, 
    stock: 45, 
    rating: 4.8, 
    isFeatured: true, 
    images: [{ url: '/images/iphone15-pro.jpg', alt: 'iPhone 15 Pro' }] 
  }, 
  { 
    _id: '2', 
    name: 'Samsung Galaxy S24 Ultra', 
    description: 'Revolutionary smartphone with AI features.', 
    category: 'smartphones', 
    brand: 'samsung', 
    price: 1199, 
    stock: 32, 
    rating: 4.7, 
    isFeatured: true, 
    images: [{ url: '/images/galaxy-s24-ultra.jpg', alt: 'Samsung Galaxy S24 Ultra' }] 
  }, 
  { 
    _id: '3', 
    name: 'MacBook Pro 16 inch', 
    description: 'Supercharged by M3 Pro chip.', 
    category: 'laptops', 
    brand: 'apple', 
    price: 2399, 
    stock: 18, 
    rating: 4.9, 
    isFeatured: true, 
    images: [{ url: '/images/macbook-pro-16.jpg', alt: 'MacBook Pro 16 inch' }] 
  }, 
  { 
    _id: '4', 
    name: 'AirPods Pro', 
    description: 'Advanced Active Noise Cancellation.', 
    category: 'accessories', 
    brand: 'apple', 
    price: 249, 
    stock: 120, 
    rating: 4.8, 
    isFeatured: true, 
    images: [{ url: '/images/airpods-pro-2.jpg', alt: 'AirPods Pro' }] 
  } 
]; 
 
app.get('/api', (req, res) =
  res.json({ message: 'Electronics Store API is working!' }); 
}); 
 
app.get('/api/products', (req, res) =
  res.json({ 
    success: true, 
    data: { products } 
  }); 
}); 
 
app.get('/api/products/featured', (req, res) =
  const featured = products.filter(p =
  res.json({ 
    success: true, 
    data: { products: featured } 
  }); 
}); 
 
const PORT = 5000; 
app.listen(PORT, () =
  console.log('Server running on port ' + PORT); 
  console.log('API: http://localhost:5000/api'); 
  console.log('Products: http://localhost:5000/api/products'); 
}); 
