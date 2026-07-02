let cart = [];

document.addEventListener("DOMContentLoaded", () => {
  // Check for unique elements on the page to identify where we are
  const orderForm = document.getElementById("orderForm");
  const menuList = document.getElementById("menuList");

  // ========== MENU PAGE ==========
  if (menuList) {
    window.filterMenu = function (category) {
      const items = document.querySelectorAll('.menu-card');
      items.forEach(item => {
        if (category === 'all' || item.classList.contains(category)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    };

    window.orderProduct = function (productName, price) {
      const order = { productName, price };
      localStorage.setItem("currentOrder", JSON.stringify(order));
      window.location.href = "order.html";
    };

    document.querySelectorAll(".menu-card .btn").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.innerText = "Redirecting...";
        setTimeout(() => {
          btn.innerText = "Order";
        }, 300);
      });
    });
  }

  // ========== ORDER PAGE ==========
  if (orderForm) {
    document.querySelectorAll(".add-to-cart").forEach(button => {
      button.addEventListener("click", () => {
        const name = button.dataset.name;
        const price = parseInt(button.dataset.price, 10);
        addToCart(name, price);
      });
    });

    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      validateForm();
    });

    const closeBtn = document.getElementById("closePopup");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        document.getElementById("checkoutPopup").classList.add("hidden");
      });
    }

    const stored = localStorage.getItem("currentOrder");
    if (stored) {
      const item = JSON.parse(stored);
      addToCart(item.productName, item.price);
      localStorage.removeItem("currentOrder");
    }

    updateCartDisplay();
  }
});

// ========== Transfered Cart Functions ==========

function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  updateCartDisplay();
}

function updateCartDisplay() {
  const container = document.getElementById("selectedItems");
  const totalSpan = document.getElementById("totalPrice");

  if (container && totalSpan) {
    container.innerHTML = cart.map(item =>
      `<div>${item.quantity} × ${item.name} (Rp ${(item.price * item.quantity).toLocaleString("id-ID")})</div>`
    ).join("");

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalSpan.textContent = total.toLocaleString("id-ID");
  }
}

function validateForm() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const addons = document.getElementById("addons").value;
  const size = document.querySelector('input[name="size"]:checked');
  const agree = document.getElementById("agree").checked;

  let error = "";
  if (!name || !email || address.length < 10 || !addons || !size || !agree) {
    error = "Please complete all fields and agree to terms.";
  }

  if (cart.length === 0) {
    error += "<br/>Please add at least one item to your order.";
  }

  document.getElementById("formError").innerHTML = error;
  if (error !== "") return;

  const summary = cart.map(item =>
    `${item.quantity} × ${item.name} - Rp ${(item.price * item.quantity).toLocaleString("id-ID")}`
  ).join("<br/>");

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  document.getElementById("orderSummaryText").innerHTML = `
    You ordered:<br/>${summary}<br/><br/><strong>Total:</strong> Rp ${total.toLocaleString("id-ID")}
  `;

  document.getElementById("checkoutPopup").classList.remove("hidden");
  document.getElementById("orderForm").reset();
  cart = [];
  updateCartDisplay();
}
