# 🏭 Warehouse Management System (WMS)

A modern, full-stack warehouse management system built with React, TypeScript, Node.js, Express, and PostgreSQL.

## ✨ Features

- 🔐 **Authentication & Authorization** - JWT-based authentication with role-based access control
- 📦 **Product Management** - Complete CRUD operations for product catalog
- 📍 **Location Management** - Organize warehouse with custom locations (Receiving, Storage, Picking, Packing, Shipping)
- 📊 **Inventory Tracking** - Real-time stock levels across multiple locations
- 🔄 **Stock Operations** - Receive, ship, transfer, and adjust inventory
- 📈 **Analytics** - Inventory overview, low stock alerts, and movement history
- 📱 **Responsive UI** - Beautiful, modern interface with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand (State Management)
- React Router
- Axios
- Lucide React (Icons)

### Backend
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Bcrypt

## 📋 Prerequisites

- Node.js v18+ and npm
- PostgreSQL database
- Git

## 🚀 Installation

### 1. Clone the repository

\`\`\`bash
git clone https://github.com/YOUR_USERNAME/warehouse-wms.git
cd warehouse-wms
\`\`\`

### 2. Backend Setup

\`\`\`bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start backend server
npm run dev
\`\`\`

Backend will run on http://localhost:5000

### 3. Frontend Setup

\`\`\`bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start frontend development server
npm run dev
\`\`\`

Frontend will run on http://localhost:5173

## 📖 Usage

1. **Register/Login**: Create an account or login at http://localhost:5173
2. **Add Products**: Navigate to Products page and add your product catalog
3. **Create Locations**: Set up warehouse locations (Receiving, Storage, etc.)
4. **Manage Inventory**: Adjust stock levels, receive shipments, transfer between locations

## 🗂️ Project Structure

\`\`\`
warehouse-wms/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── server.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── store/
│       ├── types/
│       └── App.tsx
└── README.md
\`\`\`

## 🔒 Environment Variables

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 5000)
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - Token expiration (default: 7d)
- `CORS_ORIGIN` - Allowed CORS origin

### Frontend (.env)
- `VITE_API_URL` - Backend API URL

## 📸 Screenshots

(Add screenshots here)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Your Name - [GitHub Profile](https://github.com/YOUR_USERNAME)

## 🙏 Acknowledgments

- Built as a learning project
- Inspired by modern warehouse management systems