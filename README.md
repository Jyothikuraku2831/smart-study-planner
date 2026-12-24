# 📚 Smart Study Planner

A web-based application designed to help students organize their study schedules, manage study sessions, and track their learning progress through an interactive dashboard.

## 🌐 Live Demo

- **Frontend:** [Smart Study Planner](https://smart-study-planner-jo29.onrender.com/)
- **Backend API:** [Smart Study Planner API](https://smart-study-planner-api-xz66.onrender.com/)

## ✨ Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing using bcryptjs
- Add, View, Edit and Delete Study Sessions
- Study Progress Tracking
- Dashboard with Study Statistics
- Calendar View
- Upcoming Study Sessions
- 25-Minute Study Timer
- Analytics Page
- User Profile Page
- Responsive Purple-Themed UI

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs

**Deployment**
- GitHub
- Render

## 📂 Project Structure

```text
Smart Study Planner/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Jyothikuraku2831/smart-study-planner.git
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=https://smart-study-planner-api-xz66.onrender.com/api
```

Start the frontend:

```bash
npm run dev
```

## 🎯 Project Objective

The objective of Smart Study Planner is to help students plan their study activities, manage time effectively, organize study sessions, and monitor their academic progress.

## 👩‍💻 Developed By

**Jyothi**  
B.Tech – Artificial Intelligence and Machine Learning

## 🚀 Future Enhancements

- AI-Based Study Recommendations
- Smart Notifications and Reminders
- Weekly and Monthly Study Reports
- Personalized Learning Suggestions
