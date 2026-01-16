const INITIAL_PRODUCTS = [
    { id: 1, name: "Wireless Noise-Canceling Headphones", category: "Electronics", price: 299.99, inStock: true, image: 'assets/headphones.png' },
    { id: 2, name: "Ergonomic Office Chair", category: "Home & Garden", price: 189.50, inStock: true, image: 'assets/chair.png' },
    { id: 3, name: "Smart Fitness Watch", category: "Electronics", price: 129.99, inStock: false, image: 'assets/watch.png' },
    { id: 4, name: "Organic Cotton T-Shirt", category: "Clothing", price: 24.99, inStock: true, image: 'assets/tshirt.jpg' },
    { id: 5, name: "Ceramic Plant Pot", category: "Home & Garden", price: 35.00, inStock: true, image: 'assets/plant.jpg' },
    { id: 6, name: "Developer Laptop Stand", category: "Accessories", price: 45.99, inStock: true, image: 'assets/laptop_stand.jpg' },
    { id: 7, name: "Mechanical Keyboard", category: "Electronics", price: 149.00, inStock: false, image: 'assets/keyboard.jpg' },
    { id: 8, name: "Waterproof Hiking Backpack", category: "Accessories", price: 89.95, inStock: true, image: 'assets/backpack.jpg' },
];

// State
let products = [];
let filters = {
    search: "",
    category: "",
    status: "" // "In Stock", "Out of Stock"
};

// DOM Elements
const productListEl = document.getElementById('productList');
const noResultsEl = document.getElementById('noResults');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const stockFilter = document.getElementById('stockFilter');
const addProductForm = document.getElementById('addProductForm');
const addProductModal = new bootstrap.Modal(document.getElementById('addProductModal'));

// Initialize Application
function init() {
    loadData();
    setupEventListeners();
    renderProducts();
}

function loadData() {
    const storedData = localStorage.getItem('products');
    if (storedData) {
        products = JSON.parse(storedData);
    } else {
        products = [...INITIAL_PRODUCTS];
        saveData();
    }
}

function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
}

function setupEventListeners() {
    // Search & Filter
    searchInput.addEventListener('input', (e) => {
        filters.search = e.target.value.toLowerCase();
        renderProducts();
    });

    categoryFilter.addEventListener('change', (e) => {
        filters.category = e.target.value;
        renderProducts();
    });

    stockFilter.addEventListener('change', (e) => {
        filters.status = e.target.value;
        renderProducts();
    });

    // Add Product
    addProductForm.addEventListener('submit', handleAddProduct);
}

function renderProducts() {
    productListEl.innerHTML = '';

    // Filter logic
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(filters.search);
        const matchesCategory = filters.category === '' || product.category === filters.category;

        let matchesStatus = true;
        if (filters.status === 'In Stock') matchesStatus = product.inStock;
        if (filters.status === 'Out of Stock') matchesStatus = !product.inStock;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Empty State
    if (filteredProducts.length === 0) {
        noResultsEl.classList.remove('d-none');
    } else {
        noResultsEl.classList.add('d-none');

        // Render Cards
        filteredProducts.forEach(product => {
            const cardCol = document.createElement('div');
            cardCol.className = 'col-sm-6 col-lg-3 fade-in';

            // Image handling
            let imageHtml = '';
            if (product.image) {
                imageHtml = `<div class="product-image-container">
                                <img src="${product.image}" alt="${product.name}" class="product-image">
                             </div>`;
            } else {
                imageHtml = `<div class="product-image-container placeholder-image d-flex align-items-center justify-content-center bg-light text-secondary">
                                <i class="fas fa-image fa-2x opacity-50"></i>
                             </div>`;
            }

            cardCol.innerHTML = `
                <div class="card product-card shadow-sm h-100">
                    ${imageHtml}
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge bg-light text-secondary border">${product.category}</span>
                            <span class="badge ${product.inStock ? 'badge-in-stock' : 'badge-out-of-stock'}">
                                ${product.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                        </div>
                        <h5 class="card-title fw-bold mb-1">${product.name}</h5>
                        <h6 class="text-primary fw-bold mb-3">$${product.price.toFixed(2)}</h6>
                        
                        <div class="mt-auto pt-3 border-top">
                            <button onclick="toggleStock(${product.id})" class="btn btn-sm w-100 ${product.inStock ? 'btn-outline-danger' : 'btn-outline-success'}">
                                ${product.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
            productListEl.appendChild(cardCol);
        });
    }
}

// Global scope function for onclick handler
window.toggleStock = function (id) {
    const product = products.find(p => p.id === id);
    if (product) {
        product.inStock = !product.inStock;
        saveData();
        renderProducts();
    }
};

function handleAddProduct(e) {
    e.preventDefault();

    const name = document.getElementById('productName').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value;
    const inStock = document.getElementById('productStock').checked;

    const newProduct = {
        id: Date.now(), // simple unique ID
        name,
        price,
        category,
        inStock
    };

    products.unshift(newProduct);
    saveData();

    // Reset and Close Modal
    addProductForm.reset();
    addProductModal.hide();

    // Re-render
    // Clear filters to show the new product at the top
    filters.search = "";
    filters.category = "";
    filters.status = "";
    searchInput.value = "";
    categoryFilter.value = "";
    stockFilter.value = "";

    renderProducts();
}

// Start App
init();
