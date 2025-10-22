const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory product storage
let products = [
  { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics' },
  { id: 2, name: 'T-Shirt', price: 19.99, category: 'Clothing' },
  { id: 3, name: 'Headphones', price: 99.99, category: 'Electronics' }
];

// Serve HTML
app.get('/', (req, res) => {
  const html = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>E-commerce Admin</title>
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: Arial, sans-serif;
      }
      body {
        background-color: #f5f5f5;
        padding: 20px;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        background: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      }
      h1 {
        text-align: center;
        color: #333;
        margin-bottom: 30px;
      }
      .form-group {
        margin-bottom: 15px;
      }
      label {
        display: block;
        margin-bottom: 5px;
        font-weight: bold;
      }
      input, select {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 16px;
      }
      button {
        background-color: #4CAF50;
        color: white;
        padding: 10px 20px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 16px;
        margin-top: 10px;
      }
      button:hover {
        background-color: #45a049;
      }
      .product-list {
        margin-top: 30px;
      }
      .product-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 15px;
        border: 1px solid #ddd;
        border-radius: 4px;
        margin-bottom: 10px;
        background: #f9f9f9;
      }
      .product-info {
        flex-grow: 1;
      }
      .delete-btn {
        background-color: #f44336;
        margin-left: 10px;
      }
      .delete-btn:hover {
        background-color: #d32f2f;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>E-commerce Admin Panel</h1>
      
      <h2>Add New Product</h2>
      <form id="productForm">
        <div class="form-group">
          <label for="name">Product Name:</label>
          <input type="text" id="name" required>
        </div>
        <div class="form-group">
          <label for="price">Price:</label>
          <input type="number" id="price" step="0.01" required>
        </div>
        <div class="form-group">
          <label for="category">Category:</label>
          <select id="category" required>
            <option value="">Select a category</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Books">Books</option>
            <option value="Home">Home</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <button type="submit">Add Product</button>
      </form>

      <div class="product-list">
        <h2>Products</h2>
        <div id="products">
          <!-- Products will be dynamically inserted here -->
        </div>
      </div>
    </div>

    <script>
      // Function to fetch and display products
      async function fetchProducts() {
        try {
          const response = await fetch('/api/products');
          const products = await response.json();
          const productsContainer = document.getElementById('products');
          
          if (products.length === 0) {
            productsContainer.innerHTML = '<p>No products available. Add some products to get started!</p>';
            return;
          }

          productsContainer.innerHTML = products.map(function(product) {
            return [
              '<div class="product-item" data-id="', product.id, '">',
              '  <div class="product-info">',
              '    <h3>', escapeHtml(product.name), '</h3>',
              '    <p>$', product.price.toFixed(2), ' • ', escapeHtml(product.category), '</p>',
              '  </div>',
              '  <button class="delete-btn" onclick="deleteProduct(', product.id, ')">Delete</button>',
              '</div>'
            ].join('');
          }).join('');
          
          // Helper function to escape HTML
          function escapeHtml(unsafe) {
            return unsafe
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
          }
        } catch (error) {
          console.error('Error fetching products:', error);
        }
      }

      // Function to add a new product
      async function addProduct(event) {
        event.preventDefault();
        
        const product = {
          name: document.getElementById('name').value,
          price: parseFloat(document.getElementById('price').value),
          category: document.getElementById('category').value
        };

        try {
          const response = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(product)
          });
          
          if (response.ok) {
            // Clear the form
            document.getElementById('productForm').reset();
            // Refresh the product list
            fetchProducts();
          } else {
            console.error('Failed to add product');
          }
        } catch (error) {
          console.error('Error adding product:', error);
        }
      }

      // Function to delete a product
      async function deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        try {
          const response = await fetch('/api/products/' + id, {
            method: 'DELETE'
          });
          
          if (response.ok) {
            // Remove the product from the UI
            const productElement = document.querySelector('.product-item[data-id="' + id + '"]');
            if (productElement) {
              productElement.remove();
            }
            // Refresh the product list to handle empty state
            fetchProducts();
          } else {
            console.error('Failed to delete product');
          }
        } catch (error) {
          console.error('Error deleting product:', error);
        }
      }

      // Event listeners
      document.getElementById('productForm').addEventListener('submit', addProduct);

      // Initial load
      document.addEventListener('DOMContentLoaded', fetchProducts);
    </script>
  </body>
  </html>
  `;
  res.send(html);
});

// API Routes
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).send('Product not found');
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const product = {
    id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
    name: req.body.name,
    price: parseFloat(req.body.price),
    category: req.body.category
  };
  products.push(product);
  res.status(201).json(product);
});

app.delete('/api/products/:id', (req, res) => {
  const productIndex = products.findIndex(p => p.id === parseInt(req.params.id));
  if (productIndex === -1) return res.status(404).send('Product not found');

  const deletedProduct = products.splice(productIndex, 1);
  res.json(deletedProduct[0]);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
