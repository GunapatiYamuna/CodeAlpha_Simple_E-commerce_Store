# CodeAlpha_Simple_E-commerce_Store

A full-stack E-commerce web application developed as part of the CodeAlpha internship.

## 📁 Project Structure

```text
ECOMMERCE/
├── backend/
│   ├── models/        # Database Schemas (Cart, Order, Product, User)
│   ├── .env           # Environment variables (Excluded in Git)
│   ├── package.json   # Node.js dependencies
│   └── server.js      # Express Server setup
└── frontend/
    ├── index.html     # Homepage
    ├── product.html   # Product listings
    ├── cart.html      # Shopping cart page
    ├── login.html     # User login
    ├── register.html  # User registration
    └── script.js      # Frontend JS logic

## Technologies Used
* **Frontend:** HTML5, CSS3, JavaScript
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (via Mongoose)

## How to Run Locally

### Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file and configure your database URI and port.
4. Start the server: `node server.js`

### Frontend Setup
1. Simply open `frontend/index.html` in your browser or run it using a local live server extension.
