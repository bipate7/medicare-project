
// --- Shop State ---
const state = {
  products: [],
  cart: [],
  orders: [],
  recentViews: [],
  searchQuery: "",
  loading: false,
};

// --- Mock Data ---
const PRODUCTS = [
  { id: '1', name: 'Paracetamol 500mg', category: 'Medicines', price: 2.50, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=300&q=80', rating: 4.8, reviews: 124, seller: 'MediCare Hub', badge: 'Best Seller' },
  { id: '2', name: 'N95 Face Mask (Pack of 5)', category: 'Essentials', price: 15.00, image: 'https://images.unsplash.com/photo-1585842378087-5b65fea3f64c?auto=format&fit=crop&w=300&q=80', rating: 4.9, reviews: 850, seller: 'SafetyFirst', badge: 'Top Rated' },
  { id: '3', name: 'Digital Thermometer', category: 'Equipment', price: 25.00, image: 'https://images.unsplash.com/photo-1584036561566-b93708170c97?auto=format&fit=crop&w=300&q=80', rating: 4.5, reviews: 45, seller: 'MediTech' },
  { id: '4', name: 'Vitamin C 1000mg', category: 'Vitamins', price: 8.99, image: 'https://images.unsplash.com/photo-1577401239170-6997421dc411?auto=format&fit=crop&w=300&q=80', rating: 4.7, reviews: 210, seller: 'NutraLife' },
  { id: '5', name: 'Blood Pressure Monitor', category: 'Equipment', price: 45.00, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=300&q=80', rating: 4.6, reviews: 89, seller: 'MediTech' },
  { id: '6', name: 'Hand Sanitizer 500ml', category: 'Essentials', price: 5.50, image: 'https://images.unsplash.com/photo-1585302685770-4d872a912bb6?auto=format&fit=crop&w=300&q=80', rating: 4.8, reviews: 340, seller: 'CleanHands' },
  { id: '7', name: 'Diabetes Test Kit', category: 'Equipment', price: 35.00, image: 'https://images.unsplash.com/photo-1579684385180-1ea5589d1484?auto=format&fit=crop&w=300&q=80', rating: 4.9, reviews: 150, seller: 'MediCare Hub', badge: 'Essential' },
  { id: '8', name: 'Calcium Tablets', category: 'Vitamins', price: 12.00, image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=300&q=80', rating: 4.5, reviews: 76, seller: 'NutraLife' },
];

const ADS = [
  { id: 1, title: 'Mega Health Sale', subtitle: 'Up to 50% off on Vitamins', bg: 'bg-gradient-to-r from-purple-500 to-indigo-600', text: 'text-white' },
  { id: 2, title: 'Stay Safe Essentials', subtitle: 'Masks & Sanitizers at low prices', bg: 'bg-gradient-to-r from-emerald-500 to-teal-600', text: 'text-white' },
  { id: 3, title: 'Diabetes Care', subtitle: 'Get your test kits today', bg: 'bg-gradient-to-r from-blue-500 to-cyan-600', text: 'text-white' },
];

const MOCK_ORDERS = [
  {
    id: 'ORD-7829',
    date: '2026-02-05T14:30:00',
    total: 45.50,
    status: 'Delivered',
    items: [
      { name: 'N95 Face Mask', qty: 2, price: 15.00 },
      { name: 'Hand Sanitizer', qty: 1, price: 5.50 }
    ],
    tracking: [
      { status: 'Order Placed', time: 'Feb 05, 14:30', done: true },
      { status: 'Shipped', time: 'Feb 06, 09:00', done: true },
      { status: 'Out for Delivery', time: 'Feb 07, 08:00', done: true },
      { status: 'Delivered', time: 'Feb 07, 12:45', done: true }
    ]
  },
  {
    id: 'ORD-8112',
    date: '2026-02-07T10:00:00',
    total: 25.00,
    status: 'Processing',
    items: [
      { name: 'Digital Thermometer', qty: 1, price: 25.00 }
    ],
    tracking: [
      { status: 'Order Placed', time: 'Feb 07, 10:00', done: true },
      { status: 'Processing', time: 'Feb 07, 10:05', done: true },
      { status: 'Shipped', time: '-', done: false },
      { status: 'Delivered', time: '-', done: false }
    ]
  }
];

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  // Load state
  const savedCart = localStorage.getItem('medicare_cart');
  if (savedCart) state.cart = JSON.parse(savedCart);

  const savedViews = localStorage.getItem('medicare_recent_views');
  if (savedViews) state.recentViews = JSON.parse(savedViews);

  initOrders();

  // Setup Listeners
  setupShopListeners();

  // Render Cart Count
  updateCartUI();

  // If Shop tab is active, load content
  const shopTab = document.querySelector('[data-tab="shop"]');
  if (shopTab && shopTab.classList.contains('active')) {
    initShop();
  }

  // Observe tab changes
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === "attributes" && mutation.attributeName === "class") {
        const target = mutation.target;
        if (target.id === "tab-shop" && !target.classList.contains("hidden")) {
          if (state.products.length === 0) initShop();
        }
      }
    });
  });

  const shopSection = document.getElementById("tab-shop");
  if (shopSection) observer.observe(shopSection, { attributes: true });
});

// --- Core Logic ---

async function initShop() {
  if (state.loading) return;
  state.loading = true;
  renderShopSkeleton();
  await new Promise(r => setTimeout(r, 600)); // Simulate delay
  state.products = PRODUCTS;
  state.loading = false;
  renderShopHome();
}

function initOrders() {
  state.orders = [...MOCK_ORDERS, ...(JSON.parse(localStorage.getItem('medicare_orders') || '[]'))];
}

// --- Carousel State & Logic ---
let currentAdIndex = 0;
let carouselInterval;

function startCarousel() {
  if (carouselInterval) clearInterval(carouselInterval);
  carouselInterval = setInterval(() => {
    currentAdIndex = (currentAdIndex + 1) % ADS.length;
    renderCarousel();
  }, 5000);
}

function renderCarousel() {
  const container = document.getElementById("adCarousel");
  if (!container) return;

  const ad = ADS[currentAdIndex];
  container.innerHTML = `
    <div class="absolute inset-0 ${ad.bg} transition-all duration-1000 ease-in-out">
       <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-30"></div>
       <div class="relative z-10 h-full flex items-center justify-center p-8 text-center animate-fade-in">
          <div class="max-w-2xl">
            <span class="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur text-white text-xs font-bold mb-4 uppercase tracking-widest border border-white/30 animate-slide-up">Limited Time Offer</span>
            <h2 class="text-4xl md:text-5xl font-bold ${ad.text} mb-4 leading-tight animate-slide-up" style="animation-delay: 0.1s">${ad.title}</h2>
            <p class="text-lg ${ad.text} opacity-90 mb-8 max-w-lg mx-auto animate-slide-up" style="animation-delay: 0.2s">${ad.subtitle}</p>
            <button onclick="scrollToProducts()" class="px-8 py-3 bg-white text-slate-900 font-bold rounded-full hover:bg-slate-50 hover:scale-105 transition-all shadow-lg animate-slide-up" style="animation-delay: 0.3s">Shop Now</button>
          </div>
       </div>
    </div>
    
    <div class="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
      ${ADS.map((_, i) => `
        <button onclick="setAd(${i})" class="w-2 h-2 rounded-full transition-all ${i === currentAdIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white'}"></button>
      `).join('')}
    </div>
  `;
}

window.setAd = (index) => {
  currentAdIndex = index;
  renderCarousel();
  startCarousel();
};

window.scrollToProducts = () => {
  const el = document.getElementById("allProductsGrid");
  if (el) el.scrollIntoView({ behavior: "smooth" });
};

// --- Rendering Home ---

function renderShopSkeleton() {
  const container = document.getElementById("shopContent");
  container.innerHTML = `
    <div class="h-64 bg-slate-100 rounded-2xl animate-pulse mb-8"></div>
    <div class="flex gap-4 overflow-x-auto mb-8 pb-2">
      ${Array(5).fill(0).map(() => `<div class="w-32 h-10 bg-slate-100 rounded-full animate-pulse flex-shrink-0"></div>`).join('')}
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
       ${Array(8).fill(0).map(() => `
         <div class="h-80 bg-slate-100 rounded-2xl animate-pulse"></div>
       `).join('')}
    </div>
  `;
}

function renderShopHome() {
  const container = document.getElementById("shopContent");
  const greetingEl = document.getElementById("shopGreeting");

  // Greeting
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
  if (greetingEl) greetingEl.innerHTML = `${timeGreeting}, User! <span class="hidden md:inline text-slate-400">• Check out today's exclusive deals.</span>`;

  // HTML Structure
  let html = `
    <div id="adCarousel" class="relative rounded-3xl overflow-hidden shadow-xl h-64 md:h-96 mb-10 group bg-slate-100"></div>
  `;

  // Personalization
  const recommended = state.products.filter(p => p.category === 'Vitamins' || p.rating > 4.7).slice(0, 4);

  if (state.recentViews.length > 0) {
    const recentProds = state.products.filter(p => state.recentViews.includes(p.id)).slice(0, 4);
    if (recentProds.length > 0) {
      html += `
         <div class="mb-10 animate-on-scroll">
           <div class="flex justify-between items-end mb-6">
             <div>
               <h3 class="text-2xl font-bold text-slate-900">Pick up where you left off</h3>
               <p class="text-slate-500 text-sm">Recently viewed items</p>
             </div>
           </div>
           <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
             ${recentProds.map(p => createProductCard(p)).join('')}
           </div>
         </div>
       `;
    }
  }

  if (recommended.length > 0) {
    html += `
         <div class="mb-10 animate-on-scroll">
           <div class="flex justify-between items-end mb-6">
             <div>
               <h3 class="text-2xl font-bold text-slate-900">Recommended for You</h3>
               <p class="text-slate-500 text-sm">Based on trends in your area</p>
             </div>
             <button class="text-primary font-semibold text-sm hover:underline">View All</button>
           </div>
           <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
             ${recommended.map(p => createProductCard(p)).join('')}
           </div>
         </div>
       `;
  }

  // Categories
  const categories = ["All", ...new Set(state.products.map(p => p.category))];
  html += `
    <div class="mb-8 animate-on-scroll">
      <h3 class="text-xl font-bold text-slate-900 mb-4">Browse by Category</h3>
      <div class="flex flex-wrap gap-2">
         ${categories.map((c, i) => `
           <button class="px-6 py-3 rounded-full ${i === 0 ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-600 border border-slate-200 hover:border-primary hover:text-primary'} text-sm font-semibold transition-all shadow-sm">
             ${c}
           </button>
         `).join('')}
      </div>
    </div>
  `;

  // All Products
  html += `
    <div class="mb-10 animate-on-scroll" id="allProductsGrid">
        <h3 class="text-2xl font-bold text-slate-900 mb-6">Explore Pharmacy</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           ${state.products.map(p => createProductCard(p)).join('')}
        </div>
    </div>
  `;

  container.innerHTML = html;

  renderCarousel();
  startCarousel();
  attachProductCardsAnimation();
}

function createProductCard(product) {
  return `
    <div class="product-card group bg-white rounded-2xl border border-slate-200 hover:border-primary/30 hover:shadow-xl transition-all duration-300 relative overflow-hidden h-full flex flex-col">
       ${product.badge ? `<div class="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md z-10 shadow-lg">${product.badge}</div>` : ''}
       
       <div class="relative aspect-square overflow-hidden bg-gray-50 cursor-pointer" onclick="viewProduct('${product.id}')">
          <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
          <div class="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
             <button onclick="event.stopPropagation(); addToCart('${product.id}')" class="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-primary hover:text-white shadow-lg transition-all transform translate-y-4 group-hover:translate-y-0" title="Add to Cart">
               <i class="fa-solid fa-cart-shopping"></i>
             </button>
             <button onclick="event.stopPropagation(); viewProduct('${product.id}')" class="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-primary hover:text-white shadow-lg transition-all transform translate-y-4 group-hover:translate-y-0 delay-75" title="View Details">
               <i class="fa-solid fa-eye"></i>
             </button>
          </div>
       </div>

       <div class="p-4 flex-1 flex flex-col">
          <div class="text-xs text-slate-400 mb-1">${product.category}</div>
          <h3 class="font-bold text-slate-900 text-lg mb-1 leading-tight group-hover:text-primary transition-colors cursor-pointer" onclick="viewProduct('${product.id}')">${product.name}</h3>
          
          <div class="flex items-center gap-1 mb-3">
            <i class="fa-solid fa-star text-amber-400 text-xs"></i>
            <span class="text-xs font-bold text-slate-700">${product.rating}</span>
            <span class="text-xs text-slate-400">(${product.reviews})</span>
          </div>

          <div class="mt-auto flex justify-between items-center">
             <span class="text-xl font-bold text-slate-900">$${product.price.toFixed(2)}</span>
             <button onclick="addToCart('${product.id}')" class="text-sm font-semibold text-primary bg-primary/5 px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white transition-all">Add</button>
          </div>
       </div>
    </div>
  `;
}

// --- Product Actions ---

window.addToCart = (id) => {
  const product = state.products.find(p => p.id === id);
  if (!product) return;

  const existing = state.cart.find(x => x.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateCartUI();

  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast flex items-center p-4 mb-4 rounded-xl border-l-4 border-green-500 bg-white shadow-2xl animate-fade-in z-50`;
  toast.innerHTML = `
      <img src="${product.image}" class="w-10 h-10 rounded object-cover mr-3">
      <div>
        <div class="text-sm font-bold text-slate-900">Added to Cart</div>
        <div class="text-xs text-slate-500">${product.name}</div>
      </div>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
};

window.viewProduct = (id) => {
  const product = state.products.find(p => p.id === id);
  if (!product) return;

  // Track View
  if (!state.recentViews.includes(id)) {
    state.recentViews.unshift(id);
    if (state.recentViews.length > 5) state.recentViews.pop();
    localStorage.setItem('medicare_recent_views', JSON.stringify(state.recentViews));
  }

  const modal = document.getElementById("productModal");
  const content = document.getElementById("productModalContent");

  content.innerHTML = `
    <div class="w-full md:w-1/2 h-64 md:h-full bg-gray-50 flex items-center justify-center p-8 relative">
       <!-- Trust Badge overlay -->
       <div class="absolute top-4 left-4 z-10 flex flex-col gap-2">
          <span class="bg-white/80 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-slate-600 shadow-sm"><i class="fa-solid fa-check-circle text-green-500"></i> Verified Seller</span>
          <span class="bg-white/80 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-slate-600 shadow-sm"><i class="fa-solid fa-shield-cat text-blue-500"></i> Genuine</span>
       </div>
       <img src="${product.image}" class="max-w-full max-h-full object-contain rounded-xl shadow-lg mix-blend-multiply">
    </div>
    <div class="w-full md:w-1/2 p-8 overflow-y-auto">
       <div class="flex items-center gap-2 mb-4">
          <span class="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded uppercase tracking-wider">${product.category}</span>
          ${product.badge ? `<span class="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded uppercase tracking-wider">${product.badge}</span>` : ''}
       </div>
       
       <h2 class="text-3xl font-bold text-slate-900 mb-2">${product.name}</h2>
       
       <div class="flex items-center gap-4 mb-6">
          <div class="flex text-amber-400 text-sm">
             <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star-half-stroke"></i>
          </div>
          <span class="text-sm text-slate-500 underline">${product.reviews} reviews</span>
          <span class="text-sm text-slate-400">•</span>
          <button onclick="viewSellerInfo('${product.seller}')" class="text-sm text-blue-600 font-medium hover:underline"><i class="fa-solid fa-store mr-1"></i> ${product.seller}</button>
       </div>

       <h3 class="text-3xl font-bold text-slate-900 mb-6">$${product.price.toFixed(2)}</h3>

       <p class="text-slate-600 leading-relaxed mb-8">
         Premium quality ${product.name} sourced from top pharmaceutical partners. Verified for safety and efficacy. 
         Includes secure packaging and fast delivery options.
       </p>

       <div class="flex gap-4 mb-8">
          <button onclick="addToCart('${product.id}'); closeModals()" class="flex-1 bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary-dark shadow-xl shadow-primary/30 transition-all hover:-translate-y-1">
            Add to Cart
          </button>
          <button class="w-14 h-14 rounded-xl border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all">
            <i class="fa-solid fa-heart text-xl"></i>
          </button>
       </div>

       <div class="border-t border-gray-100 pt-6 space-y-3 text-sm text-slate-500">
          <div class="flex items-center gap-3"><i class="fa-solid fa-truck-fast text-slate-900 w-5"></i> Free delivery on orders over $50</div>
          <div class="flex items-center gap-3"><i class="fa-solid fa-shield-halved text-slate-900 w-5"></i> 100% Genuine Products</div>
          <div class="flex items-center gap-3"><i class="fa-solid fa-rotate-left text-slate-900 w-5"></i> 7 Days Return Policy</div>
       </div>
    </div>
  `;

  openModal('productModal');
};

window.viewSellerInfo = (name) => {
  alert(`Mock Seller Info for ${name}: \nRating: 4.9/5\nLocation: Mumbai, India\njoined: 2023`);
};

// --- Cart Logic ---

function saveCart() {
  localStorage.setItem('medicare_cart', JSON.stringify(state.cart));
}

function updateCartUI() {
  const count = state.cart.reduce((acc, item) => acc + item.qty, 0);
  const badge = document.getElementById("cartCount");
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-64 text-slate-400">
        <i class="fa-solid fa-cart-shopping text-4xl mb-4 opacity-20"></i>
        <p>Your cart is empty</p>
      </div>
    `;
    totalEl.textContent = "$0.00";
    return;
  }

  let total = 0;
  container.innerHTML = state.cart.map((item, idx) => {
    total += item.price * item.qty;
    return `
      <div class="flex gap-4 mb-4 pb-4 border-b border-gray-50 last:border-0 animation-fade-in-up" style="animation-delay: ${idx * 0.05}s">
         <img src="${item.image}" class="w-16 h-16 rounded-lg object-cover bg-gray-50">
         <div class="flex-1">
            <div class="flex justify-between mb-1">
               <h4 class="font-semibold text-slate-900 line-clamp-1">${item.name}</h4>
               <button onclick="removeFromCart('${item.id}')" class="text-slate-400 hover:text-red-500 text-xs"><i class="fa-solid fa-trash"></i></button>
            </div>
            <p class="text-xs text-slate-500 mb-2">${item.category}</p>
            <div class="flex justify-between items-center">
               <span class="font-bold text-slate-900">$${(item.price * item.qty).toFixed(2)}</span>
               <div class="flex items-center gap-2 bg-slate-50 rounded-lg p-1">
                  <button onclick="updateQty('${item.id}', -1)" class="w-5 h-5 flex items-center justify-center bg-white rounded shadow-sm text-xs text-slate-600 hover:text-primary">-</button>
                  <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
                  <button onclick="updateQty('${item.id}', 1)" class="w-5 h-5 flex items-center justify-center bg-white rounded shadow-sm text-xs text-slate-600 hover:text-primary">+</button>
               </div>
            </div>
         </div>
      </div>
    `;
  }).join('');

  totalEl.textContent = "$" + total.toFixed(2);
}

window.updateQty = (id, delta) => {
  const item = state.cart.find(x => x.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else {
    saveCart();
    updateCartUI();
    renderCart();
  }
};

window.removeFromCart = (id) => {
  state.cart = state.cart.filter(x => x.id !== id);
  saveCart();
  updateCartUI();
  renderCart();
};

// --- Orders Logic ---

function renderOrderList() {
  const container = document.getElementById("orderList");
  if (!container) return;

  if (state.orders.length === 0) {
    container.innerHTML = `<div class="p-6 text-center text-slate-400 text-sm">No orders yet</div>`;
    return;
  }

  const sorted = [...state.orders].sort((a, b) => new Date(b.date) - new Date(a.date));

  container.innerHTML = sorted.map(o => `
    <div onclick="viewOrder('${o.id}')" class="p-4 border-b border-gray-100 cursor-pointer hover:bg-white transition-colors group">
       <div class="flex justify-between items-start mb-1">
         <span class="font-bold text-slate-700 text-sm group-hover:text-primary transition-colors">${o.id}</span>
         <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getStatusColor(o.status)}">${o.status}</span>
       </div>
       <div class="text-xs text-slate-500 mb-1">${new Date(o.date).toLocaleDateString()}</div>
       <div class="text-sm font-semibold text-slate-900">$${o.total.toFixed(2)}</div>
    </div>
  `).join('');
}

function getStatusColor(status) {
  switch (status) {
    case 'Delivered': return 'bg-green-100 text-green-700';
    case 'Shipped': return 'bg-blue-100 text-blue-700';
    case 'Processing': return 'bg-amber-100 text-amber-700';
    case 'Cancelled': return 'bg-red-100 text-red-700';
    default: return 'bg-gray-100 text-slate-600';
  }
}

window.viewOrder = (id) => {
  const order = state.orders.find(o => o.id === id);
  if (!order) return;

  const container = document.getElementById("orderDetails");

  // Timeline Logic
  const timelineHTML = order.tracking.map((t, i) => `
     <div class="flex gap-4 relative pb-8 last:pb-0">
        ${i !== order.tracking.length - 1 ? `<div class="absolute left-[11px] top-6 bottom-0 w-0.5 ${t.done ? 'bg-primary' : 'bg-gray-200'}"></div>` : ''}
        <div class="relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${t.done ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-gray-200 text-gray-400'} transition-all">
           <i class="fa-solid fa-${t.done ? 'check' : 'circle'} text-[10px]"></i>
        </div>
        <div class="${t.done ? 'opacity-100' : 'opacity-50'} transition-opacity">
           <h4 class="text-sm font-bold text-slate-900">${t.status}</h4>
           <div class="text-xs text-slate-500">${t.time}</div>
           ${t.status === 'Order Placed' && !t.done ? '<div class="text-xs text-amber-600 mt-1">Pending Confirmation</div>' : ''}
        </div>
     </div>
  `).join('');

  container.innerHTML = `
     <div class="animate-fade-in">
        <div class="flex justify-between items-start mb-6">
           <div>
              <h2 class="text-2xl font-bold text-slate-900">Order Details</h2>
              <p class="text-sm text-slate-500">Order #${order.id}</p>
           </div>
           
           <div class="flex gap-2">
              ${(order.status === 'Processing' || order.status === 'Order Placed') ? `
                 <button onclick="cancelOrder('${order.id}')" class="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-all">
                   Cancel Order
                 </button>
              ` : ''}
              <button onclick="downloadInvoice('${order.id}')" class="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all">
                <i class="fa-solid fa-download mr-1"></i> Invoice
              </button>
           </div>
        </div>

        <div class="bg-gray-50 rounded-xl p-6 mb-6 border border-gray-100">
           <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Track Shipment</h3>
           <div class="pl-2">
              ${timelineHTML}
           </div>
        </div>

        <div class="space-y-4 mb-6">
           <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider">Items</h3>
           ${order.items.map(item => `
              <div class="flex justify-between items-center py-2 border-b border-dashed border-gray-200 last:border-0">
                 <div class="flex items-center gap-3">
                    <div class="w-8 h-8 bg-slate-100 rounded flex items-center justify-center text-slate-400 text-xs">
                       <i class="fa-solid fa-cube"></i>
                    </div>
                    <div>
                       <div class="text-sm font-medium text-slate-900">${item.name}</div>
                       <div class="text-xs text-slate-500">Qty: ${item.qty}</div>
                    </div>
                 </div>
                 <div class="text-sm font-bold text-slate-900">$${(item.price * item.qty).toFixed(2)}</div>
              </div>
           `).join('')}
        </div>

        <div class="flex justify-between items-center pt-4 border-t border-gray-100">
           <span class="font-bold text-slate-600">Total Amount</span>
           <span class="text-xl font-bold text-primary">$${order.total.toFixed(2)}</span>
        </div>
     </div>
  `;
};

window.downloadInvoice = (id) => {
  const btn = event.currentTarget;
  const originalHtml = btn.innerHTML;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1"></i>`;
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = `<i class="fa-solid fa-check mr-1"></i> Saved`;
    showToast("Invoice downloaded");
    setTimeout(() => { btn.innerHTML = originalHtml; btn.disabled = false; }, 2000);
  }, 1500);
};

window.cancelOrder = (id) => {
  if (!confirm("Are you sure?")) return;
  const order = state.orders.find(o => o.id === id);
  if (order) {
    order.status = 'Cancelled';
    order.tracking.push({ status: 'Cancelled', time: new Date().toLocaleTimeString(), done: true });
    saveOrders();
    renderOrderList();
    viewOrder(id);
    showToast("Order cancelled");
  }
};

window.proceedToCheckout = () => {
  const btn = document.getElementById("checkoutBtn");
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> Processing...`;
  btn.disabled = true;

  setTimeout(() => {
    const newOrder = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      date: new Date().toISOString(),
      total: state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0),
      status: 'Processing',
      items: state.cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      tracking: [
        { status: 'Order Placed', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), done: true },
        { status: 'Processing', time: 'In progress', done: true },
        { status: 'Shipped', time: '-', done: false },
        { status: 'Delivered', time: '-', done: false }
      ]
    };

    state.orders.unshift(newOrder);
    saveOrders();
    state.cart = [];
    saveCart();
    updateCartUI();
    renderCart();

    closeModals();
    showToast("Order placed successfully!");

    setTimeout(() => {
      openModal('ordersModal');
      initOrders();
      renderOrderList();
      viewOrder(newOrder.id);
    }, 1000);

    btn.innerHTML = "Proceed to Checkout";
    btn.disabled = false;
  }, 2000);
};

function saveOrders() {
  const newOnly = state.orders.filter(o => !MOCK_ORDERS.find(m => m.id === o.id));
  localStorage.setItem('medicare_orders', JSON.stringify(newOnly));
}

// --- Listeners ---
function setupShopListeners() {
  document.getElementById("shopCartBtn").addEventListener("click", () => {
    renderCart();
    openModal("cartModal");
  });

  const ordersBtn = document.getElementById("shopOrdersBtn");
  if (ordersBtn) ordersBtn.addEventListener("click", () => {
    initOrders();
    renderOrderList();
    openModal("ordersModal");
  });

  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", proceedToCheckout);

  // Search Logic
  const searchInput = document.getElementById("shopSearch");
  const searchResults = document.getElementById("shopSearchResults");

  if (searchInput) {
    searchInput.addEventListener("focus", () => {
      if (searchInput.value.trim().length === 0) {
        showTrendingSearch(searchResults);
        searchResults.classList.remove("hidden");
      }
    });

    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      if (q.length === 0) {
        showTrendingSearch(searchResults);
        return;
      }

      const hits = state.products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
      searchResults.classList.remove("hidden");

      if (hits.length === 0) {
        searchResults.innerHTML = `
                <div class="p-6 text-center text-slate-500 text-sm">
                   <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                     <i class="fa-solid fa-file-circle-xmark text-xl"></i>
                   </div>
                   <p class="font-medium text-slate-700">No matches found</p>
                </div>
            `;
      } else {
        searchResults.innerHTML = `
               <div class="p-2">
                 <div class="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1">Products</div>
                 ${hits.slice(0, 5).map(p => `
                   <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors" onclick="viewProduct('${p.id}'); document.getElementById('shopSearchResults').classList.add('hidden');">
                      <img src="${p.image}" class="w-10 h-10 rounded-lg object-cover border border-slate-100">
                      <div>
                        <div class="text-sm font-semibold text-slate-900">${p.name}</div>
                        <div class="text-xs text-slate-500">$${p.price.toFixed(2)} • ${p.category}</div>
                      </div>
                   </div>
                 `).join('')}
               </div>
            `;
      }
    });

    document.addEventListener("click", (e) => {
      if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.add("hidden");
      }
    });
  }
}

function showTrendingSearch(container) {
  container.innerHTML = `
       <div class="p-4">
         <div class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Trending Now</div>
         <div class="flex flex-wrap gap-2">
            <span class="px-3 py-1 bg-slate-50 hover:bg-primary/10 hover:text-primary text-slate-600 text-sm rounded-full cursor-pointer transition-colors" onclick="fillSearch('N95 Mask')"><i class="fa-solid fa-arrow-trend-up text-xs mr-1"></i> N95 Mask</span>
            <span class="px-3 py-1 bg-slate-50 hover:bg-primary/10 hover:text-primary text-slate-600 text-sm rounded-full cursor-pointer transition-colors" onclick="fillSearch('Vitamin C')"><i class="fa-solid fa-arrow-trend-up text-xs mr-1"></i> Vitamin C</span>
            <span class="px-3 py-1 bg-slate-50 hover:bg-primary/10 hover:text-primary text-slate-600 text-sm rounded-full cursor-pointer transition-colors" onclick="fillSearch('Sanitizer')"><i class="fa-solid fa-arrow-trend-up text-xs mr-1"></i> Sanitizer</span>
         </div>
       </div>
    `;
}

window.fillSearch = (val) => {
  const input = document.getElementById('shopSearch');
  input.value = val;
  input.dispatchEvent(new Event('input'));
  input.focus();
};

function attachProductCardsAnimation() {
  const cards = document.querySelectorAll('.product-card');
  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, i * 100);
  });
}
