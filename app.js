// ===== UNIVERSAL STATIONERY - APP LOGIC =====
// Handles: cart (add/remove/qty/total), search modal, checkout flow.
// Cart persists across pages using localStorage under the key 'us_cart'.

const CART_KEY = 'us_cart';

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) { /* storage unavailable - cart just won't persist */ }
}

function cartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
}

function formatRs(n) {
  return 'Rs.' + n.toFixed(2);
}

// ---------- Cart badge ----------
function updateCartBadge() {
  const cart = readCart();
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = cartCount(cart);
  });
}

// ---------- Add to cart ----------
function handleAddToCart(btn, product) {
  if (!product || !product.name) return;
  const cart = readCart();
  const existing = cart.find(item => item.name === product.name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name: product.name, price: product.price, icon: product.icon || '✏️', qty: 1 });
  }
  writeCart(cart);
  updateCartBadge();
  renderCartItems();

  if (btn) {
    const originalText = btn.textContent;
    btn.textContent = '✔ Added!';
    btn.classList.add('added');
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = originalText;
      btn.classList.remove('added');
      btn.disabled = false;
    }, 1000);
  }
}

function removeFromCart(name) {
  let cart = readCart();
  cart = cart.filter(item => item.name !== name);
  writeCart(cart);
  updateCartBadge();
  renderCartItems();
}

function changeQty(name, delta) {
  const cart = readCart();
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(name);
    return;
  }
  writeCart(cart);
  updateCartBadge();
  renderCartItems();
}

// ---------- Render cart sidebar contents ----------
function renderCartItems() {
  const list = document.getElementById('cart-items-list');
  const totalEl = document.getElementById('cart-total-val');
  if (!list || !totalEl) return;

  const cart = readCart();

  if (cart.length === 0) {
    list.innerHTML = `<div class="cart-empty"><span>🛒</span><p>Your cart is empty</p></div>`;
    totalEl.textContent = formatRs(0);
    return;
  }

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">${item.icon}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRs(item.price)}</div>
        <div class="cart-qty-row">
          <button class="cart-qty-btn" onclick="changeQty('${escapeForJs(item.name)}', -1)">−</button>
          <span class="cart-qty-val">${item.qty}</span>
          <button class="cart-qty-btn" onclick="changeQty('${escapeForJs(item.name)}', 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${escapeForJs(item.name)}')" title="Remove">✕</button>
    </div>
  `).join('');

  totalEl.textContent = formatRs(cartTotal(cart));
}

function escapeForJs(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

// ---------- Cart sidebar open/close ----------
function openCart() {
  renderCartItems();
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-sidebar').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-sidebar').classList.remove('open');
  document.body.style.overflow = '';
}

// ---------- Checkout ----------
function openCheckout() {
  const cart = readCart();
  if (cart.length === 0) {
    return;
  }

  // Close the cart sidebar first so it doesn't sit open underneath the modal
  closeCart();

  // Build a checkout overlay on the fly so it works on every page
  let modal = document.getElementById('checkout-overlay');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'checkout-overlay';
    modal.className = 'checkout-overlay';
    document.body.appendChild(modal);
  }

  const itemsHtml = cart.map(item => `
    <div class="checkout-row">
      <span class="checkout-row-icon">${item.icon}</span>
      <span class="checkout-row-name">${item.name} <span class="checkout-row-qty">× ${item.qty}</span></span>
      <span class="checkout-row-price">${formatRs(item.price * item.qty)}</span>
    </div>
  `).join('');

  const total = cartTotal(cart);
  const shipping = total >= 2000 ? 0 : 150;
  const grandTotal = total + shipping;

  modal.innerHTML = `
    <div class="checkout-box">
      <button class="checkout-close-btn" onclick="closeCheckout()">✕</button>
      <h3>Checkout</h3>
      <div id="checkout-step-summary">
        <div class="checkout-items">${itemsHtml}</div>
        <div class="checkout-line"><span>Subtotal</span><span>${formatRs(total)}</span></div>
        <div class="checkout-line"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : formatRs(shipping)}</span></div>
        <div class="checkout-line checkout-grand"><span>Total</span><span>${formatRs(grandTotal)}</span></div>

        <div class="form-group" style="margin-top:18px;">
          <label>Full Name *</label>
          <input type="text" id="checkout-name" placeholder="Your full name" />
        </div>
        <div class="form-group">
          <label>Phone *</label>
          <input type="tel" id="checkout-phone" placeholder="+92 300 xxxxxxx" />
        </div>
        <div class="form-group">
          <label>Delivery Address *</label>
          <textarea id="checkout-address" placeholder="House / street, area, city" style="min-height:70px;"></textarea>
        </div>
        <div class="checkout-error" id="checkout-error"></div>
        <button class="btn btn-primary" style="width:100%;padding:14px;margin-top:8px;" onclick="placeOrder()">Place Order (Cash on Delivery)</button>
      </div>
      <div id="checkout-step-success" style="display:none;text-align:center;padding:24px 0;">
        <div style="font-size:48px;margin-bottom:12px;">✅</div>
        <h4 style="font-family:var(--font-head);font-weight:700;margin-bottom:8px;">Order Placed!</h4>
        <p style="font-size:14px;color:var(--gray-text);margin-bottom:20px;">Thank you${`, ` }<span id="checkout-success-name"></span>! Your order total of <strong id="checkout-success-total"></strong> will be paid via Cash on Delivery. We'll call to confirm delivery details shortly.</p>
        <button class="btn btn-primary" onclick="closeCheckout()">Continue Shopping</button>
      </div>
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  const modal = document.getElementById('checkout-overlay');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

function placeOrder() {
  const name = document.getElementById('checkout-name').value.trim();
  const phone = document.getElementById('checkout-phone').value.trim();
  const address = document.getElementById('checkout-address').value.trim();
  const errorEl = document.getElementById('checkout-error');

  if (!name || !phone || !address) {
    errorEl.textContent = 'Please fill in your name, phone, and delivery address.';
    return;
  }
  errorEl.textContent = '';

  const cart = readCart();
  const total = cartTotal(cart);
  const shipping = total >= 2000 ? 0 : 150;

  document.getElementById('checkout-success-name').textContent = name;
  document.getElementById('checkout-success-total').textContent = formatRs(total + shipping);
  document.getElementById('checkout-step-summary').style.display = 'none';
  document.getElementById('checkout-step-success').style.display = 'block';

  // Clear cart now that the order has been "placed"
  writeCart([]);
  updateCartBadge();
}

// ---------- Search ----------
// Master catalog used for global search across the site, independent of
// whichever category page happens to be open.
const SEARCH_CATALOG = [
  { name: 'Premium Ballpoint Pen (Box of 12)', price: 190, icon: '✒️', page: 'pens.html' },
  { name: 'Executive Fine Fountain Pen', price: 665, icon: '🖋️', page: 'pens.html' },
  { name: 'Ultra-Grip Ballpoint Blue (Pack of 5)', price: 120, icon: '✏️', page: 'pens.html' },
  { name: 'Gel Ink Pen Set – 8 Colors', price: 340, icon: '🖊️', page: 'pens.html' },
  { name: 'Rollerball Precision Pen 0.5mm', price: 285, icon: '✒️', page: 'pens.html' },
  { name: 'Classic Blue Ballpoint (Box of 50)', price: 550, icon: '✏️', page: 'pens.html' },
  { name: 'Calligraphy Fountain Pen Kit', price: 895, icon: '🖋️', page: 'pens.html' },
  { name: 'Glitter Gel Pen Set – 12 Colors', price: 420, icon: '✨', page: 'pens.html' },
  { name: 'Black Ink Rollerball Fine Tip', price: 195, icon: '✒️', page: 'pens.html' },
  { name: 'Erasable Gel Pen Pack of 4', price: 260, icon: '🖊️', page: 'pens.html' },
  { name: 'Inkflow Ballpoint Red (Box of 12)', price: 175, icon: '✏️', page: 'pens.html' },
  { name: 'Gold Nib Luxury Fountain Pen', price: 1250, icon: '🖋️', page: 'pens.html' },

  { name: 'Chisel Tip Calligraphy Marker', price: 190, icon: '🖊️', page: 'markers.html' },
  { name: 'Neon Highlighter Set – 6 Colors', price: 210, icon: '🖌️', page: 'markers.html' },
  { name: 'Dual Tip Whiteboard Marker Black', price: 95, icon: '✏️', page: 'markers.html' },
  { name: 'Permanent Marker Pack of 12', price: 280, icon: '🖊️', page: 'markers.html' },
  { name: 'Pastel Highlighter Pouch – 8 Shades', price: 360, icon: '🌈', page: 'markers.html' },
  { name: 'Whiteboard Marker 4-Color Set', price: 220, icon: '🖊️', page: 'markers.html' },
  { name: 'Ultra-Fine Calligraphy Brush Set', price: 475, icon: '🖌️', page: 'markers.html' },
  { name: 'Industrial Permanent Marker XL', price: 150, icon: '✒️', page: 'markers.html' },
  { name: 'Fluorescent Highlighter Twin Pack', price: 140, icon: '🖊️', page: 'markers.html' },
  { name: 'Chisel Tip Whiteboard 8-Pack', price: 560, icon: '🖊️', page: 'markers.html' },
  { name: 'Comic Illustration Marker Set', price: 890, icon: '🎨', page: 'markers.html' },
  { name: 'Quick-Dry Permanent Black Set', price: 310, icon: '✒️', page: 'markers.html' },

  { name: 'Velvet Finish Graphite Pencils (Set of 12)', price: 215, icon: '✏️', page: 'pencils.html' },
  { name: 'Color Pencil Set – 24 Shades', price: 380, icon: '🎨', page: 'pencils.html' },
  { name: 'Artist Charcoal Sticks Pack', price: 290, icon: '🖤', page: 'pencils.html' },
  { name: 'Mechanical Pencil 0.5mm (Pack of 3)', price: 175, icon: '✏️', page: 'pencils.html' },
  { name: 'Watercolor Pencils – 36 Colors', price: 640, icon: '🌈', page: 'pencils.html' },
  { name: 'Sketch Pencil HB/2B/4B/6B Set', price: 310, icon: '✏️', page: 'pencils.html' },
  { name: 'Fine Charcoal Drawing Set', price: 450, icon: '🖤', page: 'pencils.html' },
  { name: 'Mechanical Pencil 0.7mm Lead Box', price: 220, icon: '✏️', page: 'pencils.html' },
  { name: 'Professional Colored Pencils – 48 Set', price: 950, icon: '🎨', page: 'pencils.html' },
  { name: 'Graphite Block Artist Grade', price: 180, icon: '⬛', page: 'pencils.html' },
  { name: 'Willow Charcoal Vine Sticks', price: 260, icon: '🖤', page: 'pencils.html' },
  { name: 'Auto Mechanical Pencil 0.3mm', price: 395, icon: '✏️', page: 'pencils.html' },

  { name: 'Kneaded Eraser (Pack of 3)', price: 95, icon: '🩹', page: 'office.html' },
  { name: 'Liquid Paper Correction Fluid', price: 75, icon: '🧴', page: 'office.html' },
  { name: 'Heavy Duty Stapler with 1000 Staples', price: 380, icon: '📎', page: 'office.html' },
  { name: 'Binder Clips Assorted Set (30pcs)', price: 120, icon: '📎', page: 'office.html' },
  { name: 'Clear Tape Roll 12-Pack', price: 210, icon: '🧻', page: 'office.html' },
  { name: 'A4 Ruled Notebook (200 Pages)', price: 180, icon: '📓', page: 'office.html' },
  { name: 'Premium Spiral Notebook Pack of 5', price: 520, icon: '📒', page: 'office.html' },
  { name: 'Electric Eraser Pen Rechargeable', price: 650, icon: '⚡', page: 'office.html' },
  { name: 'Double-Sided Tape Heavy Duty', price: 145, icon: '🧻', page: 'office.html' },
  { name: 'Mini Stapler Pastel Colors', price: 240, icon: '📎', page: 'office.html' },
  { name: 'Hardcover Journal A5 Dotted', price: 420, icon: '📔', page: 'office.html' },
  { name: 'Masking Tape Washi Set', price: 350, icon: '🎀', page: 'office.html' },
];

function openSearch() {
  document.getElementById('search-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  const input = document.getElementById('search-input');
  if (input) {
    input.value = '';
    renderSearchResults('');
    setTimeout(() => input.focus(), 50);
  }
}

function closeSearch() {
  document.getElementById('search-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function renderSearchResults(query) {
  const resultsEl = document.getElementById('search-results');
  if (!resultsEl) return;

  const q = query.trim().toLowerCase();
  if (!q) {
    resultsEl.innerHTML = `<p class="search-hint">Start typing to search across all products...</p>`;
    return;
  }

  const matches = SEARCH_CATALOG.filter(p => p.name.toLowerCase().includes(q));

  if (matches.length === 0) {
    resultsEl.innerHTML = `<p class="search-hint">No products found for "${escapeHtml(query)}".</p>`;
    return;
  }

  resultsEl.innerHTML = matches.slice(0, 8).map(p => `
    <a href="${p.page}" class="search-result-item">
      <span class="search-result-icon">${p.icon}</span>
      <span class="search-result-name">${p.name}</span>
      <span class="search-result-price">${formatRs(p.price)}</span>
    </a>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Init on every page ----------
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSearch();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeCheckout();
      closeMobileMenu();
    }
  });
});

function toggleMobileMenu() {
  const nav = document.querySelector('.nav-links');
  if (!nav) return;
  nav.classList.toggle('open');
}

function closeMobileMenu() {
  const nav = document.querySelector('.nav-links');
  if (!nav) return;
  nav.classList.remove('open');
}

// ---------- Download Product Details ----------
function downloadProductDetails(productName, productBrand, productSpecs = {}) {
  const timestamp = new Date().toLocaleDateString('en-PK');
  const content = `
UNIVERSAL STATIONERY - PRODUCT DETAILS
======================================

Product Name: ${productName}
Brand: ${productBrand}
Date: ${timestamp}

PRODUCT SPECIFICATIONS:
${Object.entries(productSpecs).map(([key, value]) => `  ${key}: ${value}`).join('\n')}

QUALITY ASSURANCE:
  ✓ Non-toxic and child-safe materials
  ✓ Tested to international standards
  ✓ Backed by our quality guarantee
  ✓ Eco-friendly packaging

CUSTOMER SUPPORT:
  Website: www.universalstationery.pk
  Email: info@universalstationery.pk
  Phone: +92 21 3456 7890
  Bulk Orders: orders@universalstationery.pk

Thank you for choosing Universal Stationery!
======================================
`;

  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${productName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_details.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
