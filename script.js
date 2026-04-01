/* =========================================
   SWEET TREATS BAKERY - JavaScript
   Full interactive cart, modals, animations
   ========================================= */

// ==========================================
//  CART STATE
// ==========================================
const cart = [];

const cakeImages = {
    'Chocolate Cake': 'images/chocolate-cake.png',
    'Vanilla Cake': 'images/vanilla-cake.png',
    'Red Velvet Cake': 'images/red-velvet-cake.png',
    'Black Forest Cake': 'images/black-forest-cake.png',
};

// ==========================================
//  NAVBAR
// ==========================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// Mobile menu
function toggleMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const links = document.getElementById('navLinks');
    btn.classList.toggle('active');
    links.classList.toggle('show');
}

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('mobileMenuBtn').classList.remove('active');
        document.getElementById('navLinks').classList.remove('show');
    });
});

// ==========================================
//  FLOATING PARTICLES
// ==========================================
function createParticles() {
    const container = document.getElementById('particles');
    const count = 20;
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 200 + 40;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 20 + 15) + 's';
        particle.style.animationDelay = (Math.random() * 15) + 's';
        container.appendChild(particle);
    }
}
createParticles();

// ==========================================
//  SCROLL ANIMATIONS
// ==========================================
const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px',
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            // Add stagger delay for siblings
            const siblings = entry.target.parentElement.querySelectorAll('.animate-on-scroll');
            let delay = 0;
            siblings.forEach((sibling, i) => {
                if (sibling === entry.target) delay = i * 100;
            });
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, delay);
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

// ==========================================
//  STAT COUNTER ANIMATION
// ==========================================
function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const update = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(update);
            } else {
                counter.textContent = target.toLocaleString();
            }
        };
        update();
    });
}

// Start counters when hero stats become visible
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.hero-stats');
if (statsSection) statsObserver.observe(statsSection);

// ==========================================
//  CART FUNCTIONALITY
// ==========================================
function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    updateCartUI();
    showToast(`${name} added to cart!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

function updateCartUI() {
    const itemsContainer = document.getElementById('cartItems');
    const emptyEl = document.getElementById('cartEmpty');
    const footerEl = document.getElementById('cartFooter');
    const countEl = document.getElementById('cartCount');
    const totalEl = document.getElementById('totalPrice');

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Update count badge
    countEl.textContent = totalItems;
    countEl.classList.toggle('show', totalItems > 0);

    if (cart.length === 0) {
        emptyEl.style.display = 'block';
        footerEl.style.display = 'none';
        // Remove cart items (keep empty div)
        itemsContainer.querySelectorAll('.cart-item').forEach(el => el.remove());
        return;
    }

    emptyEl.style.display = 'none';
    footerEl.style.display = 'block';
    totalEl.textContent = `₹${totalPrice.toLocaleString()}`;

    // Re-render items
    const existingItems = itemsContainer.querySelectorAll('.cart-item');
    existingItems.forEach(el => el.remove());

    cart.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <img src="${cakeImages[item.name] || ''}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString()}</div>
            </div>
            <div class="cart-item-controls">
                <button class="cart-qty-btn" onclick="changeQty(${index}, -1)">−</button>
                <span class="cart-item-qty">${item.qty}</span>
                <button class="cart-qty-btn" onclick="changeQty(${index}, 1)">+</button>
            </div>
        `;
        itemsContainer.appendChild(div);
    });
}

function toggleCart() {
    const overlay = document.getElementById('cartOverlay');
    const sidebar = document.getElementById('cartSidebar');
    const isOpen = sidebar.classList.contains('show');

    overlay.classList.toggle('show', !isOpen);
    sidebar.classList.toggle('show', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
}

function checkout() {
    if (cart.length === 0) return;
    toggleCart();
    setTimeout(() => openOrderModal(), 300);
}

// ==========================================
//  QUICK VIEW MODAL
// ==========================================
let currentModalItem = { name: '', price: 0, qty: 1 };

function quickView(name, price, image, desc) {
    currentModalItem = { name, price, qty: 1 };

    document.getElementById('modalImage').src = image;
    document.getElementById('modalImage').alt = name;
    document.getElementById('modalName').textContent = name;
    document.getElementById('modalDesc').textContent = desc;
    document.getElementById('modalPrice').textContent = `₹${price}`;
    document.getElementById('modalOldPrice').textContent = `₹${Math.round(price * 1.25)}`;
    document.getElementById('modalQty').textContent = '1';

    document.getElementById('quickViewOverlay').classList.add('show');
    document.getElementById('quickViewModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeQuickView() {
    document.getElementById('quickViewOverlay').classList.remove('show');
    document.getElementById('quickViewModal').classList.remove('show');
    document.body.style.overflow = '';
}

function changeModalQty(delta) {
    currentModalItem.qty = Math.max(1, currentModalItem.qty + delta);
    document.getElementById('modalQty').textContent = currentModalItem.qty;
}

function addModalToCart() {
    const existing = cart.find(item => item.name === currentModalItem.name);
    if (existing) {
        existing.qty += currentModalItem.qty;
    } else {
        cart.push({
            name: currentModalItem.name,
            price: currentModalItem.price,
            qty: currentModalItem.qty,
        });
    }
    updateCartUI();
    closeQuickView();
    showToast(`${currentModalItem.name} (×${currentModalItem.qty}) added to cart!`);
};

// ==========================================
//  ORDER MODAL
// ==========================================
function openOrderModal() {
    // Set minimum date to today
    const dateInput = document.getElementById('deliveryDate');
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate() + 1).padStart(2, '0'); // tomorrow minimum
    dateInput.min = `${yyyy}-${mm}-${dd}`;
    dateInput.value = `${yyyy}-${mm}-${dd}`;

    document.getElementById('orderFormSection').style.display = 'block';
    document.getElementById('orderSuccessSection').style.display = 'none';
    document.getElementById('orderOverlay').classList.add('show');
    document.getElementById('orderModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeOrderModal() {
    document.getElementById('orderOverlay').classList.remove('show');
    document.getElementById('orderModal').classList.remove('show');
    document.body.style.overflow = '';
}

function submitOrder(e) {
    e.preventDefault();

    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const address = document.getElementById('customerAddress').value;
    const date = document.getElementById('deliveryDate').value;

    // Build order summary
    let itemsList = '';
    let total = 0;
    if (cart.length > 0) {
        cart.forEach(item => {
            itemsList += `${item.name} ×${item.qty} — ₹${(item.price * item.qty).toLocaleString()}<br>`;
            total += item.price * item.qty;
        });
    } else {
        itemsList = 'Custom order (to be discussed)<br>';
    }

    const summaryHTML = `
        <strong>Name:</strong> ${name}<br>
        <strong>Phone:</strong> ${phone}<br>
        <strong>Address:</strong> ${address}<br>
        <strong>Delivery Date:</strong> ${date}<br>
        <hr style="border-color: var(--border-color); margin: 10px 0;">
        <strong>Items:</strong><br>${itemsList}
        ${total > 0 ? `<hr style="border-color: var(--border-color); margin: 10px 0;"><strong>Total: ₹${total.toLocaleString()}</strong>` : ''}
    `;

    document.getElementById('orderSummary').innerHTML = summaryHTML;
    document.getElementById('orderFormSection').style.display = 'none';
    document.getElementById('orderSuccessSection').style.display = 'block';

    // Clear cart
    cart.length = 0;
    updateCartUI();

    // Reset form
    document.getElementById('orderForm').reset();
}

// ==========================================
//  TOAST NOTIFICATIONS
// ==========================================
let toastTimeout;

function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');

    clearTimeout(toastTimeout);
    msgEl.textContent = message;
    toast.classList.add('show');

    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ==========================================
//  SMOOTH SCROLL FOR ANCHOR LINKS
// ==========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ==========================================
//  KEYBOARD: Close modals on Escape
// ==========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeQuickView();
        closeOrderModal();
        if (document.getElementById('cartSidebar').classList.contains('show')) {
            toggleCart();
        }
    }
});