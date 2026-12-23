# Restaurant Management and Online Ordering System (MERN Stack)

**Spice Garden** is a full-stack restaurant website. Customers can browse the menu, add food to a cart, place Cash on Delivery orders and track them. Administrators manage foods, categories, customers and orders from a dashboard.

Built with **MongoDB, Express.js, React and Node.js**, all in plain JavaScript.

---

## ⚡ Quick Start (one command)

You only need **Node.js 20+**. MongoDB is started automatically if it is not installed.

```bash
cd restaurant-management
npm install      # first time only: installs everything and creates backend/.env
npm run dev      # starts database + backend + frontend and opens the website
```

The website opens at **http://localhost:5173**. Press **Ctrl + C** to stop everything.

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@restaurant.com | admin123 |
| Customer | customer@test.com | customer123 |

The sample data also has 3 customers with reviews (`ayesha@test.com`, `hamza@test.com`, `sara@test.com`, password `customer123`). The demo customer has one delivered order waiting to be rated, so you can try the rating pop-up straight away.

What `npm run dev` does, in order:

1. **[DB]** Uses your MongoDB if one is already running on port 27017. Otherwise it starts a local MongoDB and saves the data in the `.mongo-data` folder, so your data is kept between runs. The first run downloads MongoDB, which can take a minute.
2. **[API]** Waits for the database, then starts the Express backend on port 5000. If the database is empty, it adds the sample menu and demo accounts automatically.
3. **[WEB]** Waits for the backend, then starts the React app on port 5173 and opens your browser.

To reset the database back to the sample data, run `npm run seed` while `npm run dev` is running.

---

## 1. Project Introduction

Many small restaurants still take orders only by phone. This project gives a restaurant:

- a **public website** where customers can see the menu and order online, and
- an **admin dashboard** where staff can manage the menu and process orders.

The frontend (React) talks to the backend (Express REST API), and the backend stores everything in MongoDB.

## 2. Project Objectives

1. Build a complete web application using the MERN stack.
2. Store all data (users, foods, categories, orders) in MongoDB using Mongoose models.
3. Implement secure authentication with **bcrypt**, **JWT** and **HTTP-only cookies**.
4. Support two user roles: **Customer** and **Admin**, with protected routes.
5. Implement a working shopping cart and checkout where **prices are calculated on the server**.
6. Create a responsive, professional user interface that works on mobile phones.

## 3. Features

### Customer
- Register, login and logout
- Browse the homepage (hero, introduction, categories, popular dishes, offers, testimonials, contact info)
- View all food items, **search** by name and **filter** by category
- View food details, choose quantity
- Shopping cart: add, remove, increase/decrease quantity, subtotal, delivery fee, total
- Checkout with name, phone, address, instructions and **Cash on Delivery**
- Order confirmation with a unique **Order ID** (e.g. `ORD-20261212-482913`)
- Order history and **order tracking timeline** (Pending → Confirmed → Preparing → Out for Delivery → Delivered)
- Cancel an order while it is still Pending
- **Live tracking**: the order page updates by itself and shows a countdown ("Arriving in 1:23")
- **Email notifications** when the order is placed, confirmed, delivered or cancelled
- **WhatsApp to the owner**: when the customer places an order, WhatsApp opens with the order already written to the restaurant’s number (the one on the Contact page). The customer only presses Send. The owner can also receive every new order automatically (needs a Twilio account, see 8d).
- **Ratings & reviews**: when an order is delivered, a "Rate your order" pop-up opens. The customer gives 1–5 stars and a comment.
- Reviews appear on the homepage, on each food's details page, and as star ratings on the food cards
- View and update profile (name, phone, address, password)

### Admin
- Separate admin dashboard with sidebar
- Statistics: Total Orders, Total Customers, Total Food Items, Total Completed Sales
- Recent orders table
- Add, edit and delete food items (with availability and "popular" options)
- Add, edit and delete categories (a category that still has foods cannot be deleted)
- **Live order desk** (refreshes every 5 seconds) with tabs: All / New / In Progress / Delivered / Cancelled
- New orders are highlighted, with a red "new" badge in the sidebar and an alert on the dashboard
- **Confirm** starts the delivery timer: the order moves by itself Confirmed → Preparing → Out for Delivery → **Delivered** (2 minutes by default), and the button then shows **✅ Order Delivered**
- **Reject** cancels a new order, and **Mark delivered now** finishes an order early
- Any status can still be set by hand on the order details page
- Email alert to the restaurant for every new order
- **💬 Send on WhatsApp** button on every order (order desk and order details): opens WhatsApp with the customer’s chat and the order details already written. Works instantly, no setup.
- **Reviews page**: see every rating and comment, filter by stars, delete unsuitable reviews. The dashboard shows the average customer rating.
- View customers (with order count and delivered spend) and delete customer accounts

### Order Statuses
`Pending`, `Confirmed`, `Preparing`, `Out for Delivery`, `Delivered`, `Cancelled`

### Pricing Rules
- Delivery fee: **Rs. 150**
- **Free delivery** for orders of Rs. 2,000 or more
- Max quantity per item: 20

## 4. Technologies Used

| Part | Technology |
|------|------------|
| Frontend | React 19, JavaScript, HTML5, CSS3, React Router DOM, Axios, Vite |
| Backend | Node.js, Express.js 5, REST API |
| Database | MongoDB with Mongoose 9 |
| Authentication | bcryptjs (bcrypt password hashing), jsonwebtoken (JWT), HTTP-only cookies (cookie-parser) |
| Other | dotenv (environment variables), cors, nodemon (development) |
| One-command runner | concurrently (runs several commands together), wait-on (waits until a service is ready), mongodb-memory-server (starts a local MongoDB automatically) |

> **Note:** We use `bcryptjs`, the pure-JavaScript version of bcrypt. It uses the same bcrypt algorithm but needs no C++ build tools, so it installs easily on Windows, Mac and Linux.

## 5. Requirements

- **Node.js** version 20 or newer (check with `node -v`)
- **npm** (comes with Node.js)
- **MongoDB**: *optional* when you use `npm run dev` from the main folder, because a local MongoDB is started automatically. You can also use:
  - MongoDB Community Server installed on your computer, **or**
  - a free **MongoDB Atlas** cloud database
- A modern web browser (Chrome, Firefox, Edge)

## 6. Installation

```bash
cd restaurant-management
npm install
```

This single command installs the packages for the main folder, `backend/` and `frontend/`. It also creates `backend/.env` with a random JWT secret, if that file does not exist yet.

## 7. MongoDB Configuration

### Automatic (default, nothing to install)
If nothing is running on port 27017, `npm run dev` starts its own MongoDB (see `scripts/start-mongodb.js`). The data is stored in `restaurant-management/.mongo-data/`. Delete that folder for a completely fresh database.

### Option A: Local MongoDB
1. Install MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Make sure the MongoDB service is running.
3. Use this connection string:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/restaurant_db
   ```
   The `restaurant_db` database is created automatically. `npm run dev` notices your MongoDB and uses it.

### Option B: MongoDB Atlas (cloud)
1. Create a free account at https://www.mongodb.com/atlas
2. Create a free cluster and a database user (username + password).
3. Under **Network Access**, allow your IP address.
4. Click **Connect → Drivers** and copy the connection string, for example:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/restaurant_db
   ```
5. With Atlas, start the backend and frontend separately (sections 9 and 10), because `npm run dev` waits for a database on your own computer.

## 8. Environment Variables

`npm install` creates `backend/.env` for you. To create it by hand, copy the example file and edit it:

```bash
cd backend
cp .env.example .env      # on Windows: copy .env.example .env
```

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Port for the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/restaurant_db` |
| `JWT_SECRET` | Secret key used to sign login tokens. Use a long random string. | `my_super_long_random_secret_123` |
| `CLIENT_URL` | Address of the React app (for CORS) | `http://localhost:5173` |
| `NODE_ENV` | `development` or `production` | `development` |
| `DELIVERY_TIME_MINUTES` | Minutes from **Confirm** until the order is automatically **Delivered** | `2` |
| `EMAIL_USER` | Gmail address that sends the order emails (optional) | `yourname@gmail.com` |
| `EMAIL_PASS` | Gmail **App Password** (16 letters). Leave empty to turn emails off. | `abcdefghijklmnop` |
| `RESTAURANT_EMAIL` | Where "new order" alerts go (defaults to `EMAIL_USER`) | `yourname@gmail.com` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio login for automatic WhatsApp messages. Leave empty to turn them off. | `AC...` |
| `TWILIO_WHATSAPP_FROM` | The WhatsApp number that sends (the Twilio sandbox number while testing) | `whatsapp:+14155238886` |
| `DEFAULT_COUNTRY_CODE` | Used to convert numbers typed like `0328-5580982` | `92` |
| `RESTAURANT_WHATSAPP` | The owner’s WhatsApp number that receives every new order (default: the Contact page number) | `0328-5580982` |
| `WHATSAPP_NOTIFY_CUSTOMER` | `true` to also message the customer about their order (default `false`) | `false` |

The frontend has one **optional** variable in `frontend/.env.example`: `VITE_API_URL`. Leave it empty during development.

> Never upload your `.env` file. It is listed in `.gitignore`.

## 8b. Order Emails (Gmail setup)

The website sends these emails with **Nodemailer**:

| When | Who gets it |
|------|-------------|
| Order placed | Customer ("We received your order") + Restaurant ("🔔 New order") |
| Admin clicks **Confirm** | Customer ("Your order is confirmed") |
| Order becomes **Delivered** | Customer ("Your order has been delivered") |
| Order rejected / cancelled | Customer ("Your order was cancelled") |

The email goes to the address the customer **registered with**.

Gmail does not accept your normal password from apps, so you need an **App Password**:

1. Go to https://myaccount.google.com/security and turn on **2-Step Verification**.
2. Go to https://myaccount.google.com/apppasswords
3. Type a name such as `Restaurant Website` and click **Create**.
4. Google shows a 16-letter password like `abcd efgh ijkl mnop`. Copy it **without spaces**.
5. Open `backend/.env` and fill in:
   ```
   EMAIL_USER=yourname@gmail.com
   EMAIL_PASS=abcdefghijklmnop
   RESTAURANT_EMAIL=yourname@gmail.com
   ```
6. Stop the project (Ctrl + C) and start it again with `npm run dev`.

In the terminal you will see lines like:
```
[API] [email] Sent "We received your order - ORD-20261213-123456" to customer@example.com
```

If `EMAIL_PASS` is empty, emails are skipped and the terminal shows `[email] Skipped ...`. Everything else keeps working.

> Tip: to receive the customer emails yourself, register a customer account on the website with your own email address.

## 8d. WhatsApp Messages

**Who gets what**

| Who | When | How |
|-----|------|-----|
| **Owner** (number on the Contact page, `0328-5580982`) | A customer places an order | **A.** The customer’s WhatsApp opens with the order written (no setup). **B.** The server sends it automatically (Twilio). |
| **Customer** | Admin presses **💬 WhatsApp** on an order | One click, no setup. |
| **Customer** | Order placed / confirmed / delivered / cancelled | Automatic, only if `WHATSAPP_NOTIFY_CUSTOMER=true` (Twilio). |

The **Confirm**, **Reject** and **WhatsApp** buttons exist only in the **Admin panel**. A visitor who opens an admin page is sent to Login, a customer is sent to the homepage, and the server refuses status changes from customers.

**A. When the customer presses Place Order (no setup).** A WhatsApp tab opens with a message for the owner’s number: order ID, customer name, phone, address, instructions, items and total. The customer presses **Send**. If the tab is blocked or closed, the confirmation page has a green **Send order on WhatsApp** button. If the order fails (for example a food is sold out), no message is opened.

**B. Automatic message to the owner (Twilio sandbox).** The server sends the new order to the owner’s WhatsApp by itself:

1. Create a free account at https://www.twilio.com and verify your phone.
2. In the Twilio Console open **Messaging → Try it out → Send a WhatsApp message**. It shows the **sandbox number** and a **join code** such as `join happy-tiger`.
3. On the **owner’s phone**, send that join message to the sandbox number on WhatsApp (once).
4. Copy your **Account SID** and **Auth Token** from the Console home page.
5. Put them in `backend/.env`:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
   RESTAURANT_WHATSAPP=0328-5580982
   ```
   (Use the sandbox number shown in your own Console.)
6. Restart the project with `npm run dev`. After an order you will see `[whatsapp] Sent to +92...` in the terminal.

If A and B are both on, the owner receives the message twice (once from the customer’s phone, once from the server). Use whichever you prefer.

**Limits of the Twilio sandbox (from Twilio’s documentation):** only phones that joined your sandbox can receive messages, a join expires after 3 days, and free-form text like ours is only allowed during the customer-service window that starts when the phone messages the sandbox. To receive new-order alerts at any time in a real restaurant, you need a WhatsApp Business sender with **approved message templates**.

If Twilio is not configured, automatic messages are skipped and everything else works. A failed message never breaks an order.

## 8c. How the Delivery Timer Works

1. A customer places an order. It appears in **Admin → Orders** under **New**.
2. The admin clicks **✓ Confirm**. The server saves `confirmedAt` and `estimatedDeliveryAt` (now + `DELIVERY_TIME_MINUTES`).
3. Every 3 seconds the server (`backend/utils/orderAutoUpdater.js`) checks running orders and moves them forward by time:
   - 0–25% of the time: **Confirmed**
   - 25–60%: **Preparing**
   - 60–100%: **Out for Delivery**
   - 100%: **Delivered**, and the delivered email is sent
4. The admin and customer pages refresh by themselves and show a progress bar with a countdown.

The timer is kept in the database, so it keeps working even if the admin closes the browser or the server restarts.

## 9. How to Run the Backend (separately)

> The easiest way is `npm run dev` in the main folder (see Quick Start). Use sections 9 and 10 only if you want to run each part in its own terminal, for example with MongoDB Atlas.

```bash
cd backend

# Optional: reset the database to the sample data
# (the server also adds sample data automatically when the database is empty)
npm run seed

# Start the server (auto-restarts when you change code)
npm run dev

# or start normally
npm start
```

You should see:
```
MongoDB connected: 127.0.0.1
Server running on http://localhost:5000
```

Open http://localhost:5000/api in the browser to check it says `Restaurant API is running`.

### Demo Accounts (created automatically on first start, or by `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@restaurant.com | admin123 |
| Customer | customer@test.com | customer123 |

> ⚠️ `npm run seed` **deletes** all existing categories, foods, users and orders before adding the sample data.

### Running the automated tests

```bash
cd backend
npm test
```

The tests start a temporary in-memory MongoDB (your real data is never touched) and check login, permissions, foods, orders, the delivery timer rules and reviews.

## 10. How to Run the Frontend (separately)

Open a **second terminal** (keep the backend running):

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

The Vite dev server forwards every request starting with `/api` to `http://localhost:5000` (see `vite.config.js`). The browser therefore sees one address, and the login cookie works without extra setup.

To create a production build: `npm run build` (output goes to `frontend/dist`).

## 11. API Documentation

Base URL: `http://localhost:5000/api`

**Access levels:** 🌐 Public · 🔒 Logged-in user · 👑 Admin only

All responses are JSON. Errors look like: `{ "message": "Error description" }`

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | 🌐 | Create a customer account and log in |
| POST | `/auth/login` | 🌐 | Log in (sets the `token` HTTP-only cookie) |
| POST | `/auth/logout` | 🌐 | Log out (clears the cookie) |
| GET | `/auth/me` | 🌐 | Get the logged-in user (`{ "user": null }` if not logged in) |

Register body:
```json
{ "name": "Ali Khan", "email": "ali@test.com", "password": "secret12" }
```
Login body:
```json
{ "email": "ali@test.com", "password": "secret12" }
```

### Foods

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/foods` | 🌐 | List foods. Optional query: `?search=burger&category=<id>&popular=true` |
| GET | `/foods/:id` | 🌐 | Get one food |
| POST | `/foods` | 👑 | Add a food |
| PUT | `/foods/:id` | 👑 | Update a food |
| DELETE | `/foods/:id` | 👑 | Delete a food |

Food body (POST/PUT):
```json
{
  "name": "Zinger Burger",
  "description": "Crispy chicken fillet with mayo",
  "price": 650,
  "image": "https://example.com/zinger.jpg",
  "category": "<categoryId>",
  "available": true,
  "popular": false
}
```

### Categories

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/categories` | 🌐 | List categories |
| POST | `/categories` | 👑 | Add a category `{ "name": "...", "description": "..." }` |
| PUT | `/categories/:id` | 👑 | Update a category |
| DELETE | `/categories/:id` | 👑 | Delete a category (only if no foods use it) |

### Orders

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/orders` | 🔒 | Place an order |
| GET | `/orders` | 🔒 | Admin: all orders (optional `?status=Pending`). Customer: own orders only |
| GET | `/orders/:id` | 🔒 | Get one order (customers can only see their own) |
| PUT | `/orders/:id` | 🔒 | Admin: change status (`Confirmed` starts the delivery timer). Customer: may only cancel own *Pending* order |

Place order body (the server ignores any prices sent by the client and uses database prices):
```json
{
  "customerName": "Ali Khan",
  "phone": "0300-1234567",
  "address": "House 12, Street 5, Gulberg, Lahore",
  "instructions": "Less spicy please",
  "paymentMethod": "Cash on Delivery",
  "items": [
    { "food": "<foodId>", "quantity": 2 },
    { "food": "<foodId>", "quantity": 1 }
  ]
}
```

Update status body:
```json
{ "orderStatus": "Preparing" }
```

### Users

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/users` | 👑 | List customers with order count and delivered spend |
| PUT | `/users/profile` | 🔒 | Update own profile `{ name, phone, address, currentPassword?, newPassword? }` |
| DELETE | `/users/:id` | 👑 | Delete a customer (admins cannot be deleted) |

### Reviews

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/reviews` | 🌐 | Latest reviews + average rating. Optional `?food=<id>&limit=6` |
| POST | `/reviews` | 🔒 | Rate a **delivered** order (once): `{ "orderId": "...", "rating": 5, "comment": "..." }` |
| GET | `/reviews/order/:orderId` | 🔒 | The review of one order (owner or admin), or `null` |
| GET | `/reviews/all` | 👑 | All reviews with order numbers |
| DELETE | `/reviews/:id` | 👑 | Delete a review (the food ratings are recalculated) |

### Dashboard Statistics

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/stats` | 👑 | Total orders, customers, foods, completed sales, average rating and 5 recent orders |

## 12. Database Models

All relationships use MongoDB **ObjectIds**. Every model has `createdAt` and `updatedAt` (Mongoose `timestamps`).

### User
| Field | Type | Notes |
|-------|------|-------|
| name | String | required |
| email | String | required, unique, lowercase |
| password | String | bcrypt hash, hidden from queries by default |
| role | String | `customer` or `admin` (default `customer`) |
| phone | String | optional |
| address | String | optional, used to pre-fill checkout |
| createdAt | Date | automatic |

### Category
| Field | Type | Notes |
|-------|------|-------|
| name | String | required, unique |
| description | String | optional |

### Food
| Field | Type | Notes |
|-------|------|-------|
| name | String | required |
| description | String | required |
| price | Number | required, ≥ 1 |
| image | String | image URL |
| category | ObjectId → Category | required |
| available | Boolean | default `true` |
| popular | Boolean | shown on homepage, default `false` |
| averageRating | Number | average stars from reviews (calculated automatically) |
| reviewCount | Number | number of reviews (calculated automatically) |
| createdAt | Date | automatic |

### Order
| Field | Type | Notes |
|-------|------|-------|
| orderId | String | unique readable ID, e.g. `ORD-20261212-482913` |
| userId | ObjectId → User | who placed the order |
| customerName, phone, address | String | delivery information |
| instructions | String | optional |
| items | Array | `{ food (ObjectId → Food), name, image, price, quantity }`. Name and price are copied at order time. |
| subtotal | Number | calculated on the server |
| deliveryFee | Number | calculated on the server |
| totalAmount | Number | subtotal + deliveryFee |
| paymentMethod | String | `Cash on Delivery` |
| orderStatus | String | one of the 6 statuses, default `Pending` |
| autoProgress | Boolean | `true` while the delivery timer is running |
| confirmedAt | Date | when the admin clicked Confirm |
| estimatedDeliveryAt | Date | confirmedAt + delivery time |
| deliveredAt | Date | when the order was delivered |
| reviewed | Boolean | `true` after the customer rated the order |

### Review
| Field | Type | Notes |
|-------|------|-------|
| order | ObjectId → Order | unique: one review per order |
| user | ObjectId → User | who wrote it |
| userName | String | copied, so the review still shows if the user is deleted |
| foods | [ObjectId → Food] | the foods in that order |
| rating | Number | 1 to 5 |
| comment | String | optional, max 500 characters |
| createdAt | Date | automatic |
| createdAt | Date | automatic |

## 13. Project Folder Structure

```
restaurant-management/
├── package.json                   # one-command scripts: npm install, npm run dev, npm run seed
├── scripts/
│   ├── setup-env.js               # creates backend/.env on first install
│   └── start-mongodb.js           # starts a local MongoDB if none is running
├── .mongo-data/                   # local database files (created automatically, git-ignored)
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/               # The logic for each API route
│   │   ├── authController.js
│   │   ├── categoryController.js
│   │   ├── foodController.js
│   │   ├── orderController.js
│   │   ├── statsController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # protect (login check) + adminOnly
│   │   └── errorMiddleware.js     # 404 + central error handler
│   ├── models/                    # Mongoose schemas
│   │   ├── Category.js
│   │   ├── Food.js
│   │   ├── Order.js
│   │   └── User.js
│   ├── routes/                    # URL → controller mapping
│   ├── utils/
│   │   ├── constants.js           # statuses, delivery fee, delivery time
│   │   ├── generateToken.js       # creates JWT + HTTP-only cookie
│   │   ├── sendEmail.js           # order emails (Nodemailer)
│   │   ├── sendWhatsApp.js        # WhatsApp messages (Twilio API)
│   │   ├── orderAutoUpdater.js    # moves confirmed orders to Delivered over time
│   │   └── updateFoodRatings.js   # recalculates each food's average rating
│   ├── seed.js                    # sample data
│   ├── server.js                  # starting point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/                    # logo and placeholder image
│   ├── src/
│   │   ├── components/            # Navbar, Footer, FoodCard, FoodForm, Loader, layouts,
│   │   │                          # StarRating, ReviewCard, ReviewForm, Modal, Reveal (scroll animation),
│   │   │                          # SkeletonGrid (loading cards), PageHeader, OrderProgress
│   │   ├── hooks/
│   │   │   └── useNow.js          # current time, updated every second (countdowns)
│   │   ├── context/
│   │   │   ├── ToastContext.jsx   # small pop-up messages ("Added to cart")
│   │   │   ├── AuthContext.jsx    # logged-in user
│   │   │   └── CartContext.jsx    # shopping cart (saved in localStorage)
│   │   ├── pages/
│   │   │   ├── admin/             # Admin dashboard and management pages
│   │   │   ├── customer/          # Customer dashboard, orders, profile
│   │   │   └── *.jsx              # Public pages (Home, Menu, Cart, Checkout...)
│   │   ├── services/
│   │   │   └── api.js             # Axios instance
│   │   ├── utils/
│   │   │   ├── helpers.js         # price formatting, delivery fee, dates, countdown
│   │   │   ├── whatsapp.js        # admin "Send on WhatsApp" link and message
│   │   │   └── restaurantInfo.js  # restaurant phone, email, address (one place)
│   │   ├── App.jsx                # all routes
│   │   ├── main.jsx               # React entry point
│   │   ├── index.css              # base styles, buttons, forms
│   │   └── App.css                # layout and page styles
│   ├── index.html
│   ├── vite.config.js             # dev server + /api proxy
│   └── package.json
│
├── README.md
├── .gitignore
└── .env.example
```

> The frontend uses **Vite**, so the main files end in `.jsx` (`App.jsx`, `main.jsx`) because they contain JSX.

> To change the restaurant phone, email or address, edit `frontend/src/utils/restaurantInfo.js`. The Contact page, footer and homepage all read from that file.

## 14. Pages and URLs

| Page | URL | Access |
|------|-----|--------|
| Home | `/` | Public |
| Menu | `/menu` | Public |
| Food Details | `/food/:id` | Public |
| About Us | `/about` | Public |
| Contact | `/contact` | Public |
| Login / Register | `/login`, `/register` | Public |
| Cart | `/cart` | Public |
| Checkout | `/checkout` | Logged in |
| Order Confirmation | `/order-success` | Logged in |
| Customer Dashboard | `/account` | Logged in |
| My Orders | `/account/orders` | Logged in |
| Order Details / Tracking | `/account/orders/:id` | Logged in |
| My Profile | `/account/profile` | Logged in |
| Admin Dashboard | `/admin` | Admin |
| Manage Foods | `/admin/foods` | Admin |
| Add Food | `/admin/foods/add` | Admin |
| Edit Food | `/admin/foods/edit/:id` | Admin |
| Manage Categories | `/admin/categories` | Admin |
| Manage Orders | `/admin/orders` | Admin |
| Manage Customers | `/admin/customers` | Admin |
| Manage Reviews | `/admin/reviews` | Admin |

## 14b. Design

- **Colours:** warm orange `#E85D04` and saffron `#FFB703` (appetising food colours) on a cream background `#FFFAF5`, with dark brown `#1F1A17` for contrast. All colours are CSS variables at the top of `frontend/src/index.css`.
- **Fonts:** Poppins (headings) and Inter (text) from Google Fonts.
- **Animations (plain CSS):** sections fade in while scrolling (`Reveal` component), cards lift and their images zoom on hover, a shine sweeps across buttons, floating hero cards, a cart-badge "pop", loading skeletons, toasts, and an animated delivery progress bar.
- Animations are turned off automatically for users who choose "reduce motion" in their system settings.
- Fully responsive: phone, tablet and desktop.

## 15. How Authentication Works

1. The user logs in. The backend checks the password with `bcrypt.compare()`.
2. The backend creates a **JWT** containing the user's ID and puts it in an **HTTP-only cookie** named `token`.
3. The browser sends this cookie automatically with every request (`withCredentials: true` in Axios).
4. The `protect` middleware reads the cookie, verifies the JWT and attaches the user to `req.user`.
5. The `adminOnly` middleware allows the request only if `req.user.role === "admin"`.
6. JavaScript in the browser **cannot** read an HTTP-only cookie, which protects the token from XSS attacks.

## 16. Security Measures

- Passwords are hashed with bcrypt (10 salt rounds) and never returned by the API.
- JWT is stored in an HTTP-only, `SameSite=Lax` cookie (`Secure` in production).
- Admin routes are protected by the `protect` + `adminOnly` middleware.
- Customers can only see and cancel **their own** orders.
- Order totals are **calculated on the server** from database prices. Prices sent by the browser are ignored.
- Food availability and quantity (1–20) are validated before an order is saved.
- All inputs are validated on both the frontend and the backend.
- Database credentials and the JWT secret live only in `.env`, which is git-ignored.
- A central error handler returns clean error messages (invalid IDs, duplicates, validation errors).

## 17. Troubleshooting

| Problem | Solution |
|---------|----------|
| `connect ECONNREFUSED 127.0.0.1:27017` / `MongoDB connection failed` | No database is running. Start the project with `npm run dev` from the **main folder**, which starts MongoDB for you. If you run `backend` on its own, MongoDB must already be running. With Atlas, check the connection string, username, password and IP access list. |
| `proxy error ... ECONNREFUSED 127.0.0.1:5000` in the frontend terminal | The backend is not running (usually because of the MongoDB error above). Use `npm run dev` from the main folder. |
| `Missing MONGO_URI or JWT_SECRET` | `backend/.env` is missing. Run `npm install` in the main folder, or copy `backend/.env.example` to `backend/.env`. |
| `[DB] Could not start MongoDB` on first run | The first run downloads MongoDB, so check your internet connection and run `npm run dev` again. |
| Menu is empty | Run `npm run seed` (while `npm run dev` is running). |
| "Something went wrong. Please check that the server is running." | The backend stopped. Look at the `[API]` lines in the terminal for the reason. |
| `Port 5000 is already in use` | Another program is using the port. Close it, or change `PORT` in `backend/.env` **and** the proxy target in `frontend/vite.config.js`. |
| Browser does not open automatically | Open http://localhost:5173 yourself. |
| "This order was placed by a different account..." when rating | The login is shared by **all tabs** of one browser. Logging in as admin in another tab changes the login of every tab. Use one account per browser (or a private window for the second account), then rate with the account that placed the order. |
| `[whatsapp] Skipped ... (TWILIO_* settings not set)` | Automatic WhatsApp is off. The checkout still opens WhatsApp for the customer; or set up Twilio (see 8d). |
| WhatsApp does not open after Place Order | The browser blocked the pop-up. Use the green **Send order on WhatsApp** button on the confirmation page. |
| `[whatsapp] Twilio refused the message ...` | The phone has not joined the sandbox (or the join expired), or the Account SID / Auth Token is wrong. |
| `[email] Skipped ...` | Emails are off. Put your Gmail App Password in `EMAIL_PASS` (see 8b) and restart. |
| `[email] Could not send ... Invalid login` / `535` | Wrong `EMAIL_USER` or App Password, or 2-Step Verification is off. Create a new App Password. |
| Emails arrive in Spam | Normal for a new sender. Mark them as "Not spam". |
# Restaurant_Management_and_Online_ordering_System
