# 🥬 GreenBasket — Online Grocery Store

GreenBasket is a full-stack online grocery shopping platform designed to make everyday grocery shopping simple, convenient, and reliable. Customers can explore grocery products, manage their shopping carts, place orders, and get assistance from an AI-powered grocery assistant.

The platform provides separate dashboards for Admins, Store Managers, and Customers with role-based access control.

## 🌐 Live Links

- **Client:** https://green-basket-lime.vercel.app/
- **Server/API:** https://green-basket-bgy5.vercel.app/

## 📂 GitHub Repositories

- **Main Repository:** https://github.com/abdurrahmantushar/greenBasket
- **Frontend Source Code:** https://github.com/abdurrahmantushar/greenBasket/tree/main/greenbasket-client
- **Backend Source Code:** https://github.com/abdurrahmantushar/greenBasket/tree/main/greenbasket-server

## ✨ Key Features

### 🛍️ Customer Features
- Browse and explore grocery products.
- Search and filter products.
- View product details and availability.
- Add products to cart and manage quantities.
- Manage wishlist.
- Manage delivery addresses and profile information.
- Place and track orders.
- View order history.
- Interact with the AI Grocery Assistant.

### 🏪 Store Manager Features
- Dedicated Manager Dashboard.
- Manage assigned store information.
- Add, update, and manage store products.
- Manage product inventory and stock availability.
- View and manage store orders.
- Update order statuses.
- Access store-specific analytics.

### 👑 Admin Features
- Dedicated Admin Dashboard.
- Manage users and their roles.
- Manage store managers and stores.
- Manage grocery categories.
- Monitor platform activities.
- View transactions and platform analytics.

### 🤖 AI Grocery Assistant
- AI-powered grocery assistance.
- Product recommendations.
- Grocery alternatives and suggestions.
- Meal-based grocery suggestions.
- Weekly grocery list assistance.
- Grocery-related questions and answers.

## 🛠️ Technologies Used

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- Better Auth
- Framer Motion
- Recharts
- Sonner
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- Cloudinary
- Multer
- Helmet
- Express Rate Limit

### AI Integration
- Google Gemini API

### Payment Integration
- Cash on Delivery
- SSLCommerz
- Stripe

## 📁 Project Structure

```text
GreenBasket/
│
├── greenbasket-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── ...
│   ├── package.json
│   └── ...
│
└── greenbasket-server/
    ├── src/
    │   ├── config/
    │   ├── middlewares/
    │   ├── modules/
    │   ├── routes/
    │   ├── utils/
    │   └── server.ts
    ├── package.json
    └── ...
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/abdurrahmantushar/greenBasket.git
cd greenBasket
```

### 2. Setup Backend

```bash
cd greenbasket-server
npm install
```

Create a `.env` file in the server root directory.

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=your_database_name

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GEMINI_API_KEY=your_gemini_api_key
```

Run the backend development server:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd greenbasket-client
npm install
```

Create a `.env.local` file in the frontend root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

Add any additional environment variables required by your authentication and payment integrations.

Run the frontend development server:

```bash
npm run dev
```

Frontend URL: `http://localhost:3000`

> **Note:** Never commit `.env` or `.env.local` files, API keys, database credentials, or payment secrets to GitHub.

## 🔐 User Roles

| Role | Permissions |
|---|---|
| Admin | Full platform management |
| Manager | Assigned store, products, inventory, and orders |
| Customer | Shopping, cart, checkout, and order management |

The application uses role-based access control to restrict access to protected resources.

## 🧪 Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@gmail.com | 11223344 |
| Manager | man@ger.com | 11223344 |
| Customer | Create a new account | — |

## 👨‍💻 Developer

**Abdur Rahman Tushar**

- **GitHub:** https://github.com/abdurrahmantushar

## 📄 License

This project was developed for educational purposes as part of Assignment 10.
