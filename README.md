# TempHome: Premium Boarding Finder AI 🏠✨

TempHome is a high-performance student boarding platform designed with a premium "Ethereal Tech" aesthetic. It features an advanced AI Concierge that helps students find their perfect university stay using natural language processing and interactive map visualization.

<div align="center">
  <img src="frontend/public/android-chrome-192x192.png" width="80" height="80" alt="TempHome Logo" style="border-radius: 16px; margin-bottom: 1rem;" />
  <p><strong>A Premium University Boarding Marketplace</strong></p>
</div>

---

## 🚀 Key Features

- **AI Concierge (v2.0)**: Search for boarding spaces using natural language. The system automatically parses your request, pans the map, and highlights the "Best Match" property.
- **Interactive Tech-Map**: Real-time Leaflet map integration with price-tag markers and dynamic focus logic.
- **Adaptive Theme System**: Full Support for **System-Default Light & Dark Mode**. The UI automatically shifts colors to match your OS settings while maintaining a premium look.
- **Triple-Role Architecture**:
  - **Students**: Search dynamically, save favorites, and chat with the AI assistant.
  - **Landlords**: Manage properties, upload images via Cloudinary, and track listings.
  - **Admins**: Monitor platform analytics and handle moderation reports.
- **Responsive Excellence**: Bespoke design optimized for Desktop, Tablet, and Mobile (supports iPhone SE to Pro Max).

---

## 🛠️ Technology Stack

**Frontend:**
- React (Vite)
- Framer Motion (Animations)
- React Leaflet (Map Engine)
- Context API (State Management)
- Custom CSS3 (High-fidelity Glassmorphism Design System)

**Backend:**
- Node.js & Express API
- MongoDB Atlas (Mongoose Models)
- JSON Web Tokens (JWT) & Bcrypt.js (Security)
- Cloudinary (Image Hosting)

---

## 🏁 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16.x or later)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 2. Environment Setup
Create a `.env` file in the **/backend** directory (refer to `.env.example`):
```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

Create a `.env` file in the **/frontend** directory:
```env
VITE_API_URL=http://localhost:5001/api
```

### 3. Installation
```bash
# Setup Backend
cd backend
npm install
node seed.js # To seed boilerplate data

# Setup Frontend
cd ../frontend
npm install
```

### 4. Running the Project
**Terminal 1: Backend**
```bash
cd backend
npm run dev
```

**Terminal 2: Frontend**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` to explore the platform!

---

## 📸 Demo Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | admin@temphome.com | `password123` |
| **Landlord** | host@ethereal.com | `password123` |
| **Student** | student@ethereal.com | `password123` |

---
Developed by **Futuretech | Fusion 5**. All Rights Reserved.
