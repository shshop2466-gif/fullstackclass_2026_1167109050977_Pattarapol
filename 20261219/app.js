let products = [
    {
        id: 1,
        name: 'Slime Potion',
        description: 'Restores 50 HP with sweet berry flavor.',
        category: 'potion',
        price: 50,
        active: true
    },
    {
        id: 2,
        name: 'Wooden Sword',
        description: 'Starter blade for brave beginners.',
        category: 'weapon',
        price: 120,
        active: true
    },
    {
        id: 3,
        name: 'Kitty Shield',
        description: 'Cute shield that blocks slime attacks.',
        category: 'armor',
        price: 180,
        active: true
    }
];

let cart = [];

function showToast(message) {
    document.getElementById('toastMessage').textContent = message;
    const toastEl = document.getElementById('toast-container');
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

function getCategoryIcon(category) {
    const icons = {
        weapon: 'bi-sword',
        armor: 'bi-shield-shaded',
        potion: 'bi-droplet-fill',
        accessory: 'bi-gem'
    };
    return icons[category] || 'bi-box-seam';
}

function submitForm() {
    const productName = document.getElementById('productName').value.trim();
    const productDescription = document.getElementById('productDescription').value.trim();
    const productCategory = document.getElementById('productCategory').value;
    const productPrice = parseFloat(document.getElementById('productPrice').value);
    const isActive = document.getElementById('active').checked;

    if (!productName || !productCategory || isNaN(productPrice) || productPrice < 0) {
        showToast('Please enter item name, category, and valid price.');
        return;
    }

    const product = {
        id: Date.now(),
        name: productName,
        description: productDescription || 'Mystery RPG item.',
        category: productCategory,
        price: productPrice,
        active: isActive
    };

    products.push(product);

    document.getElementById('productName').value = '';
    document.getElementById('productDescription').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('active').checked = true;

    displayProducts();
    showToast(`Added "${product.name}" to the shop!`);
}

function displayProducts() {
    const productList = document.getElementById('productList');
    productList.innerHTML = '';

    const searchQuery = document.getElementById('keyword').value.toLowerCase();
    const selectedCategory = document.getElementById('categoryFilter').value;

    const filteredProducts = products.filter((product) => {
        const matchesKeyword =
            product.name.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery) ||
            product.category.toLowerCase().includes(searchQuery);
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
        return matchesKeyword && matchesCategory;
    });

    if (filteredProducts.length === 0) {
        productList.innerHTML = '<div class="col-12 text-center py-4 fs-4">No items found in this dungeon.</div>';
        return;
    }

    filteredProducts.forEach((product) => {
        const productItem = document.createElement('div');
        productItem.className = 'col-12 col-md-6 col-lg-4';
        const iconClass = getCategoryIcon(product.category);
        const disabledAttr = product.active ? '' : 'disabled';

        productItem.innerHTML = `
            <div class="rpg-card">
                <div class="rpg-card-icon">
                    <i class="bi ${iconClass}"></i>
                </div>
                <div class="card-body d-flex flex-column p-3">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 class="card-title mb-0 fs-3 fw-bold">${product.name}</h5>
                        <span class="rpg-badge ${product.active ? 'bg-success text-white' : 'bg-secondary text-white'}">
                            ${product.active ? 'Active' : 'Sold Out'}
                        </span>
                    </div>
                    <p class="card-text flex-grow-1 mb-2">${product.description}</p>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="rpg-badge bg-light text-uppercase">${product.category}</span>
                        <span class="rpg-price-tag">${product.price.toLocaleString()} G</span>
                    </div>
                    <button class="btn rpg-btn rpg-btn-yellow w-100" onclick="addToCart(${product.id})" ${disabledAttr}>
                        <i class="bi bi-cart-plus-fill me-1"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;
        productList.appendChild(productItem);
    });
}

function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    renderCart();
    showToast(`+1 ${product.name} added to cart!`);
}

function updateCartQty(productId, delta) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter((entry) => entry.id !== productId);
    }

    renderCart();
}

function renderCart() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountBadge = document.getElementById('cartCountBadge');

    cartItemsEl.innerHTML = '';

    let totalQty = 0;
    let totalPrice = 0;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<div class="text-center py-4 fs-4">Your cart is empty!</div>';
    } else {
        cart.forEach((item) => {
            totalQty += item.qty;
            totalPrice += item.price * item.qty;

            const div = document.createElement('div');
            div.className = 'cart-item-box';
            div.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold fs-4">${item.name}</div>
                        <div class="text-muted">${item.price.toLocaleString()} G x ${item.qty} = ${(item.price * item.qty).toLocaleString()} G</div>
                    </div>
                    <div class="d-flex gap-1">
                        <button class="btn rpg-btn rpg-btn-pink py-1 px-2" onclick="updateCartQty(${item.id}, -1)">-</button>
                        <button class="btn rpg-btn rpg-btn-green py-1 px-2" onclick="updateCartQty(${item.id}, 1)">+</button>
                    </div>
                </div>
            `;
            cartItemsEl.appendChild(div);
        });
    }

    cartCountBadge.textContent = totalQty;
    cartTotalEl.textContent = `${totalPrice.toLocaleString()} G`;
}

function checkoutCart() {
    if (cart.length === 0) {
        showToast('Your cart is empty.');
        return;
    }
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cart = [];
    renderCart();
    showToast(`Purchase complete! Spent ${total.toLocaleString()} G.`);
}

displayProducts();
renderCart();
