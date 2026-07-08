require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const Product = require('./models/Product');
const User = require('./models/User');
const Cart = require('./models/Cart');
const Order = require('./models/Order');

const app = express();
app.use(express.json());
app.use(cors());

// DB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("DB Connected"))
.catch(err => console.log(err));

// AUTH
function auth(req, res, next) {
    const token = req.header("Authorization")?.split(" ")[1];
    if (!token) return res.status(401).send("No token");

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch {
        res.status(400).send("Invalid token");
    }
}

// REGISTER
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).send("User exists");

    const hash = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hash });
    res.send("Registered");
});

// LOGIN
app.post('/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).send("User not found");

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(401).send("Wrong password");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
});

// PRODUCTS
app.get('/products', async (req, res) => {
    res.json(await Product.find());
});

app.get('/product/:id', async (req, res) => {
    res.json(await Product.findById(req.params.id));
});
//bult add
app.post('/products/bulk', async (req, res) => {
    try {
        const products = await Product.insertMany(req.body);
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// ===== ADD TO CART =====
app.get('/cart', auth, async (req, res) => {
    let cart = await Cart
        .findOne({ userId: req.user.id })
        .populate('items.productId');

    if (!cart) return res.json({ items: [] });

    // 🔥 remove broken products
    cart.items = cart.items.filter(i => i.productId !== null);

    await cart.save();

    res.json(cart);
});
app.post('/cart/add', auth, async (req, res) => {
    const { productId, quantity } = req.body;

    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
        cart = new Cart({
            userId: req.user.id,
            items: [{ productId, quantity }]
        });
    } else {
        const i = cart.items.findIndex(
            item => item.productId.toString() === productId
        );

        if (i > -1) cart.items[i].quantity += quantity;
        else cart.items.push({ productId, quantity });
    }

    await cart.save();

    const populated = await cart.populate('items.productId');
    res.json(populated);
});
//delecte 
app.delete("/api/products", async (req, res) => {
  try {
    await Product.deleteMany({});
    res.send("All products deleted");
  } catch (err) {
    res.status(500).send("Error deleting products");
  }
});
// ===== UPDATE QUANTITY =====
app.put('/cart/update', auth, async (req, res) => {
    const { productId, change } = req.body;

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.json({ items: [] });

    const item = cart.items.find(
        i => i.productId.toString() === productId
    );

    if (item) {
        item.quantity += change;

        if (item.quantity <= 0) {
            cart.items = cart.items.filter(
                i => i.productId.toString() !== productId
            );
        }
    }

    await cart.save();

    const populated = await cart.populate('items.productId');
    res.json(populated);
});

// ===== REMOVE ITEM =====
app.delete('/cart/remove/:id', auth, async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.json({ items: [] });

    cart.items = cart.items.filter(
        i => i.productId.toString() !== req.params.id
    );

    await cart.save();

    const populated = await cart.populate('items.productId');
    res.json(populated);
});

// ===== CHECKOUT =====
app.post('/checkout', auth, async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0)
        return res.send("Cart empty");

    let total = 0;

    for (let item of cart.items) {
        const p = await Product.findById(item.productId);
        total += p.price * item.quantity;
    }

    await Order.create({
        userId: req.user.id,
        items: cart.items,
        totalPrice: total
    });

    cart.items = [];
    await cart.save();

    res.send("Order placed");
});


// START
app.listen(5000, () => console.log("Server running"));