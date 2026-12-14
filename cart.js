import { loadSavedCart, readStorage, saveStorage, money } from "./storage.js";

export function initCart({ teams, getFeaturedTeam }) {
  let cart = loadSavedCart();

  // Create the cart drawer.
  const overlay = document.createElement("div");
  overlay.className = "market-overlay";
  overlay.id = "cartOverlay";
  overlay.innerHTML = `
    <aside class="cart-panel" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div class="panel-head">
        <h2>Your Cart <span id="cartItemCount">(0)</span></h2>
        <button class="close-market" id="closeCart" aria-label="Close cart">×</button>
      </div>
      <div id="cartItems"></div>
      <div class="cart-summary">
        <div class="summary-row"><span>Subtotal</span><strong id="cartSubtotal">$0.00</strong></div>
        <div class="summary-row"><span>Demo delivery</span><strong>FREE</strong></div>
        <div class="summary-row total"><span>Total</span><strong id="cartTotal">$0.00</strong></div>
        <button class="checkout-button" id="checkoutButton" disabled>PROCEED TO CHECKOUT →</button>
      </div>
      <details class="gift-accordion">
        <summary>🎁 Want to send a gift card?</summary>
        <div class="gift-box">
          <h3>Send a Gift Card</h3>
          <p>Create a demo gift card for someone special. Choose an amount and add a recipient.</p>
          <div class="gift-form">
            <input id="giftRecipient" placeholder="Recipient name" aria-label="Recipient name">
            <input id="giftEmail" type="email" placeholder="Recipient email" aria-label="Recipient email">
            <select id="giftAmount" aria-label="Gift card amount">
              <option value="25">$25 Gift Card</option>
              <option value="50">$50 Gift Card</option>
              <option value="100">$100 Gift Card</option>
              <option value="150">$150 Gift Card</option>
            </select>
            <button class="gift-button" id="createGift">CREATE DEMO GIFT CARD</button>
          </div>
        </div>
      </details>
    </aside>
  `;
  document.body.appendChild(overlay);

  // Create the demo checkout confirmation modal.
  const modal = document.createElement("div");
  modal.className = "checkout-modal";
  modal.id = "checkoutModal";
  modal.innerHTML = `
    <section class="checkout-card" role="dialog" aria-modal="true" aria-label="Confirm demo checkout">
      <div id="checkoutContent">
        <h2>Confirm your order</h2>
        <p>This is a demonstration checkout. No payment will be collected and no real order will be placed.</p>
        <div id="confirmSummary"></div>
        <form class="checkout-form" id="checkoutForm">
          <input name="name" required placeholder="Your name">
          <input name="email" type="email" required placeholder="Email address">
          <textarea name="note" placeholder="Delivery note (optional)"></textarea>
          <div class="checkout-actions">
            <button type="button" class="cancel-button" id="cancelCheckout">GO BACK</button>
            <button type="submit" class="checkout-button">CONFIRM DEMO ORDER</button>
          </div>
        </form>
      </div>
    </section>
  `;
  document.body.appendChild(modal);

  const toast = document.createElement("div");
  toast.className = "gift-toast";
  toast.id = "giftToast";
  toast.textContent = "✦ ADDED TO YOUR HATRIKE CART ✦";
  document.body.appendChild(toast);

  function openCart() {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
    document.getElementById("openCart").focus();
  }

  function closeCheckout() {
    modal.classList.remove("open");
  }

  document.getElementById("openCart").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeCart();
    }
  });

  function showConfetti() {
    const colors = ["#f5d18a", "#e32932", "#79c8e9", "#ffffff", "#4268dc"];

    for (let index = 0; index < 42; index += 1) {
      const piece = document.createElement("i");
      piece.className = "ribbon-piece";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[index % colors.length];
      piece.style.setProperty("--drift", `${Math.random() * 240 - 120}px`);
      piece.style.setProperty("--spin", `${Math.random() * 900 - 450}deg`);
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2100);
    }

    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
  }

  function updateCart() {
    const count = cart.reduce((total, item) => total + item.qty, 0);
    const subtotal = cart.reduce((total, item) => {
      const team = teams.find((entry) => entry.id === item.id);
      return total + team.price * item.qty;
    }, 0);

    document.getElementById("cartCount").textContent = count;
    document.getElementById("cartItemCount").textContent = `(${count})`;
    document.getElementById("cartSubtotal").textContent = money(subtotal);
    document.getElementById("cartTotal").textContent = money(subtotal);
    document.getElementById("checkoutButton").disabled = count === 0;
    saveStorage("hatrike-cart", cart);

    const cartItems = document.getElementById("cartItems");

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <strong>Your cart is waiting for a jersey.</strong>
          <span>Explore the collection and add your favourite kit.</span>
        </div>
      `;
      return;
    }

    cartItems.innerHTML = cart.map((item) => {
      const team = teams.find((entry) => entry.id === item.id);

      return `
        <div class="cart-line">
          <img src="${team.image}" alt="${team.country} jersey">
          <div>
            <h3>${team.country} Jersey</h3>
            <p>${team.player} · ${money(team.price)} each</p>
            <div class="qty-control">
              <button data-qty="${team.id}" data-delta="-1" aria-label="Decrease ${team.country} quantity">−</button>
              <span>${item.qty}</span>
              <button data-qty="${team.id}" data-delta="1" aria-label="Increase ${team.country} quantity">＋</button>
              <button class="remove-line" data-remove="${team.id}">Remove</button>
            </div>
          </div>
          <strong class="line-price">${money(team.price * item.qty)}</strong>
        </div>
      `;
    }).join("");
  }

  function addToCart(id) {
    const team = teams.find((entry) => entry.id === id);

    if (!team) {
      return;
    }

    const existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ id, qty: 1 });
    }

    updateCart();
    showConfetti();
  }

  // Handle add, quantity, and remove actions from product and cart controls.
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");

    if (addButton) {
      addToCart(addButton.dataset.add);
      return;
    }

    const quantityButton = event.target.closest("[data-qty]");

    if (quantityButton) {
      const item = cart.find((entry) => entry.id === quantityButton.dataset.qty);

      if (item) {
        item.qty += Number(quantityButton.dataset.delta);

        if (item.qty <= 0) {
          cart = cart.filter((entry) => entry.id !== quantityButton.dataset.qty);
        }

        updateCart();
      }

      return;
    }

    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
      cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
      updateCart();
    }
  });

  document.getElementById("featuredAdd").addEventListener("click", () => {
    addToCart(getFeaturedTeam().id);
  });

  // Gift cards are optional and remain collapsed until the customer opens the section.
  document.getElementById("createGift").addEventListener("click", () => {
    const name = document.getElementById("giftRecipient").value.trim();
    const email = document.getElementById("giftEmail").value.trim();
    const amount = Number(document.getElementById("giftAmount").value);

    if (!name || !email || !email.includes("@")) {
      alert("Please enter a recipient name and valid email for the demo gift card.");
      return;
    }

    const code = `HATRIKE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const gifts = readStorage("hatrike-gift-cards", []);

    gifts.push({
      code,
      name,
      email,
      amount,
      createdAt: new Date().toISOString(),
    });

    saveStorage("hatrike-gift-cards", gifts);
    alert(`🎁 Demo gift card created!

To: ${name}
Email: ${email}
Value: ${money(amount)}
Gift code: ${code}

This is a demo only; no email was sent.`);
  });

  document.getElementById("checkoutButton").addEventListener("click", () => {
    if (cart.length === 0) {
      return;
    }

    const itemCount = cart.reduce((total, item) => total + item.qty, 0);
    const total = cart.reduce((sum, item) => {
      const team = teams.find((entry) => entry.id === item.id);
      return sum + team.price * item.qty;
    }, 0);

    document.getElementById("confirmSummary").innerHTML = `
      <p><strong>${itemCount} item(s)</strong> · Demo total
      <strong class="checkout-total">${money(total)}</strong></p>
    `;

    modal.classList.add("open");
  });

  document.getElementById("cancelCheckout").addEventListener("click", closeCheckout);
  document.getElementById("checkoutForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const customerName = String(formData.get("name")).replace(/[<>]/g, "");

    document.getElementById("checkoutContent").innerHTML = `
      <div class="demo-success">
        <div class="success-icon">🏆</div>
        <h2>Demo order confirmed!</h2>
        <p>Thank you, ${customerName}! Your HATRIKE demo order has been recorded for this session.</p>
        <p><strong>No payment was taken. No real order was submitted.</strong></p>
        <button class="checkout-button" id="finishDemo">CONTINUE SHOPPING</button>
      </div>
    `;

    cart = [];
    updateCart();

    document.getElementById("finishDemo").addEventListener("click", () => {
      closeCheckout();
      closeCart();
    });
  });

  updateCart();

  return {
    closeCart,
    closeCheckout,
    isCartOpen: () => overlay.classList.contains("open"),
    isCheckoutOpen: () => modal.classList.contains("open"),
  };
}
