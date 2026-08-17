# ShopSphere — Multi-Vendor Marketplace

A portfolio-ready full-stack marketplace where customers can shop from multiple independent sellers.

## Features

### Customer
- Product search and category filtering
- Multi-vendor shopping cart
- Checkout and order creation
- Stock validation
- Customer authentication

### Seller
- Seller registration with store name
- Add, edit and delete products through API
- Seller-specific product ownership
- Seller order visibility
- Update order status

### Admin-ready architecture
- Role-based authentication
- Admin role included in the data model
- Admin can manage products/orders through protected API routes

## Tech Stack

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Deployment: Render/Railway + MongoDB Atlas

## Run locally

1. Install Node.js and MongoDB.
2. Open this project in VS Code.
3. Run:

```bash
npm install
```

4. Copy `.env.example` to `.env`.
5. Set your `MONGO_URI` and `JWT_SECRET`.
6. Run:

```bash
npm run dev
```

7. Open `http://localhost:5000`.

## Suggested portfolio upgrades

- Stripe/Razorpay payments
- Product image upload with Cloudinary
- Seller dashboard with revenue charts
- Admin dashboard
- Reviews and ratings
- Wishlist
- Coupons
- Seller verification
- Order tracking timeline
- Email notifications
- Inventory alerts
- Recommendation engine
- Pagination and advanced filters
- PWA/mobile responsive improvements

## Resume description

**ShopSphere — Multi-Vendor E-Commerce Marketplace:** Built a full-stack marketplace with customer/seller roles, JWT authentication, product search, seller-specific inventory, multi-vendor cart, checkout, stock validation and order management using Node.js, Express, MongoDB and responsive JavaScript UI.
