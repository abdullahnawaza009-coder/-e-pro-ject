// ===== SHARED HTML PARTIALS =====

function getNavHTML(activePage) {
  return `
  <div class="announce-bar">
    <span>⚡</span> Free Shipping on Orders Above Rs. 2,000! Cash on Delivery Available Nationwide <span>⚡</span>
  </div>
  <nav class="navbar">
    <div class="navbar-inner">
      <a href="index.html" class="logo">
        <span>UNIVERSAL</span><span>STATIONERY</span>
      </a>
      <div class="nav-links">
        <a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a>
        <a href="markers.html" ${activePage==='markers'?'class="active"':''}>Markers &amp; Highlighters</a>
        <a href="pens.html" ${activePage==='pens'?'class="active"':''}>Pens &amp; Ballpoints</a>
        <a href="pencils.html" ${activePage==='pencils'?'class="active"':''}>Pencils &amp; Art</a>
        <a href="office.html" ${activePage==='office'?'class="active"':''}>Office Essentials</a>
        <a href="compare.html" ${activePage==='compare'?'class="active"':''}>Compare</a>
        <a href="about.html" ${activePage==='about'?'class="active"':''}>About</a>
        <a href="contact.html" ${activePage==='contact'?'class="active"':''}>Contact</a>
      </div>
      <div class="nav-icons">
        <button class="mobile-menu-toggle" onclick="toggleMobileMenu()" title="Menu"><i class="fas fa-bars"></i></button>
        <button onclick="openSearch()" title="Search"><i class="fas fa-search"></i></button>
        <a href="sign.html" title="Account" class="nav-icon-link"><i class="fas fa-user"></i></a>
        <button onclick="openCart()" title="Cart" style="position:relative">
          <i class="fas fa-shopping-cart"></i> <span class="cart-badge">0</span>
        </button>
      </div>
    </div>
  </nav>`;
}

function getCartHTML() {
  return `
  <div class="cart-overlay" id="cart-overlay" onclick="closeCart()"></div>
  <div class="cart-sidebar" id="cart-sidebar">
    <div class="cart-header">
      <h3>🛒 Your Cart</h3>
      <button class="cart-close" onclick="closeCart()">✕</button>
    </div>
    <div class="cart-items" id="cart-items-list">
      <div class="cart-empty"><span>🛒</span><p>Your cart is empty</p></div>
    </div>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total</span>
        <span id="cart-total-val">Rs.0.00</span>
      </div>
      <button class="btn btn-primary" style="width:100%" onclick="openCheckout()">Checkout</button>
    </div>
  </div>`;
}

function getSearchHTML() {
  return `
  <div class="search-overlay" id="search-overlay" onclick="if(event.target===this)closeSearch()">
    <div class="search-box">
      <button class="search-close-btn" onclick="closeSearch()">✕</button>
      <div style="clear:both;margin-bottom:16px;">
        <p style="font-family:var(--font-head);font-weight:700;font-size:18px;">Search Products</p>
      </div>
      <div class="search-row">
        <input type="text" id="search-input" placeholder="Search for pens, markers, pencils..." oninput="renderSearchResults(this.value)" onkeydown="if(event.key==='Escape') closeSearch()" />
        <button type="button" onclick="renderSearchResults(document.getElementById('search-input').value)">🔍</button>
      </div>
      <div class="search-results" id="search-results">
        <p class="search-hint">Start typing to search across all products...</p>
      </div>
    </div>
  </div>`;
}

function getFooterHTML() {
  return `
  <footer>
    <div class="footer-inner">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="logo" style="margin-bottom:12px;font-size:16px;">
            <span style="color:var(--red)">UNIVERSAL</span><span style="color:white">STATIONERY</span>
          </div>
          <p>Universal Stationery supplies premium choices for school work, personal creativity, and heavy office ecosystems across the country.</p>
        </div>
        <div class="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="contact.html">Track Orders</a></li>
            <li><a href="contact.html">Bulk &amp; Wholesale Orders</a></li>
            <li><a href="contact.html">Return Policy</a></li>
            <li><a href="contact.html">Frequently Asked Questions</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Products</h4>
          <ul>
            <li><a href="pens.html">Gel Pens &amp; Pointers</a></li>
            <li><a href="markers.html">Whiteboard Board Markers</a></li>
            <li><a href="office.html">Erasers &amp; Correctors</a></li>
            <li><a href="pencils.html">Color Pencils</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Keep in Touch</h4>
          <p style="margin-bottom:12px;font-size:13px;">Sign up for updates on sales event collections.</p>
          <form class="footer-email-row" onsubmit="return validateFooterEmail(this)">
            <input type="email" placeholder="Your Email" required pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© 2026 Universal Stationery. All rights reserved.</p>
        <p>Secure Payment Methods via Cash on Delivery</p>
        <div class="footer-social-icons" style="margin-top:16px;display:flex;gap:16px;justify-content:center;align-items:center;">
          <a href="https://www.tiktok.com/universalstationery" target="_blank" rel="noopener noreferrer" title="TikTok" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;hover:color:var(--red);" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-tiktok"></i></a>
          <a href="https://www.facebook.com/universalstationery" target="_blank" rel="noopener noreferrer" title="Facebook" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-facebook"></i></a>
          <a href="https://www.youtube.com/@universalstationery" target="_blank" rel="noopener noreferrer" title="YouTube" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-youtube"></i></a>
          <a href="https://www.instagram.com/universalstationery" target="_blank" rel="noopener noreferrer" title="Instagram" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-instagram"></i></a>
          <a href="https://twitter.com/universalstat" target="_blank" rel="noopener noreferrer" title="Twitter" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-twitter"></i></a>
          <a href="https://www.linkedin.com/company/universalstationery" target="_blank" rel="noopener noreferrer" title="LinkedIn" style="color:white;font-size:20px;transition:all 0.3s ease;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(192,22,28,0.3);border-radius:50%;" onmouseover="this.style.background='rgba(192,22,28,0.6)';this.style.transform='scale(1.1)';" onmouseout="this.style.background='rgba(192,22,28,0.3)';this.style.transform='scale(1)';"><i class="fab fa-linkedin"></i></a>
        </div>
      </div>
    </div>
  </footer>`;
}

function validateFooterEmail(form) {
  const emailInput = form.querySelector('input[type="email"]');
  if (!emailInput) return false;
  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    alert('Please enter a valid email address with @');
    emailInput.focus();
    return false;
  }
  return true;
}