const API = "http://localhost:5000";
const token = localStorage.getItem("token");


// ===== PRODUCTS LIST =====
async function loadProducts() {
    const res = await fetch(API + "/products");
    const data = await res.json();

    const div = document.getElementById("products");
    if (!div) return;

    div.innerHTML = "";

    data.forEach(p => {
        div.innerHTML += `
            <div class="card">
                <img src="${p.image}" width="100%">
                <h3>${p.name}</h3>
                <p>₹${p.price}</p>

                <button onclick="viewProduct('${p._id}')">View</button>
                <button onclick="addToCart('${p._id}')">Add</button>
            </div>
        `;
    });
}


// ===== PRODUCT DETAILS =====
async function loadProductDetails() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;

    const res = await fetch(API + "/product/" + id);
    const p = await res.json();

    const div = document.getElementById("product");
    if (!div) return;

    div.innerHTML = `
        <div class="card">
            <img src="${p.image}" width="200">
            <h2>${p.name}</h2>
            <p>${p.description}</p>
            <h3>₹${p.price}</h3>

            <button onclick="addToCart('${p._id}')">Add to Cart</button>
        </div>
    `;
}

function viewProduct(id) {
    window.location = "product.html?id=" + id;
}


// ===== ADD TO CART =====
async function addToCart(productId) {
    if (!token) {
        alert("Login first");
        return;
    }

    await fetch(API + "/cart/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ productId, quantity: 1 })
    });

    alert("Added to cart");
}



// ================= TOKEN =================
function getToken() {
    return localStorage.getItem("token");
}

// ================= LOAD CART =================
async function loadCart() {
    const token = getToken();
    if (!token) {
        document.getElementById("cart").innerHTML = "Login first";
        return;
    }

    const res = await fetch(API + "/cart", {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    console.log("CART:", data);

    const div = document.getElementById("cart");
    div.innerHTML = "";

    let total = 0;

    if (!data.items || data.items.length === 0) {
        div.innerHTML = "<p>Cart is empty</p>";
        document.getElementById("total").innerText = "";
        return;
    }

    data.items.forEach(i => {
        // ✅ FIX: skip broken products
        if (!i.productId) return;

        const p = i.productId;
        total += p.price * i.quantity;

        div.innerHTML += `
            <div>
                <img src="${p.image}" width="80">
                <h3>${p.name}</h3>
                <p>₹${p.price}</p>

                <button onclick="updateQty('${p._id}', -1)">-</button>
                <span>${i.quantity}</span>
                <button onclick="updateQty('${p._id}', 1)">+</button>

                <button onclick="removeItem('${p._id}')">Remove</button>
                <hr>
            </div>
        `;
    });

    document.getElementById("total").innerText = "Total: ₹" + total;
}

// ================= REMOVE ITEM =================
async function removeItem(productId) {
    const token = getToken();

    const res = await fetch(API + "/cart/remove/" + productId, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    const data = await res.json();
    console.log("REMOVED:", data);

    loadCart();
}

// ================= UPDATE QTY =================
async function updateQty(productId, change) {
    const token = getToken();

    await fetch(API + "/cart/update", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ productId, change })
    });

    loadCart();
}

// ================= CHECKOUT =================
async function checkout() {
    const token = getToken();

    const res = await fetch(API + "/checkout", {
        method: "POST",
        headers: { Authorization: "Bearer " + token }
    });

    const text = await res.text();
    alert(text);

    loadCart();
}

// ================= MAKE FUNCTIONS GLOBAL =================
window.removeItem = removeItem;
window.updateQty = updateQty;
window.checkout = checkout;

// ================= AUTO LOAD =================
loadCart();

// ===== LOGIN =====
async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(API + "/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    localStorage.setItem("token", data.token);

    alert("Logged in");
    window.location = "index.html";
}


// ===== REGISTER =====
async function register() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    await fetch(API + "/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ name, email, password })
    });

    alert("Registered! Now login");
    window.location = "login.html";
}


// AUTO LOAD
loadProducts();
loadCart();
loadProductDetails();
