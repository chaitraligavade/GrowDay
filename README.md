# 🌱 GrowDay – Grow Your Habits. Grow Your Garden!

**GrowDay** is a gamified habit-tracking web application designed to make building positive habits more engaging, motivating and fun.

Instead of simply tracking daily habits, GrowDay turns everyday progress into a rewarding experience. Users earn XP, collect coins, maintain streaks, unlock achievements and monitor their personal growth through an interactive dashboard.

The idea is simple: **Every small habit you complete helps you grow!** 🌻

---

## ✨ Features

### 🔐 User Authentication
- User registration and secure login.
- Password hashing using bcrypt.
- Protected dashboard routes.
- Session management using Auth.js.

### 🌱 Habit Management
- Create new daily habits.
- Edit existing habits.
- Delete habits.
- Customize habit names, emojis and XP rewards.
- Mark habits as completed or incomplete.

### ⭐ Gamification System
- Earn XP by completing habits.
- Collect coins as rewards.
- Progress through different levels.
- Track daily and longest streaks.
- Stay motivated through achievement rewards.

### 📅 Habit History
- View previous habit completion records.
- Navigate through a calendar.
- Track consistency and daily progress.

### 🏆 Achievements
- Unlock achievements through milestones.
- Track completed challenges.
- View locked and unlocked rewards.

### 📊 Analytics Dashboard
- Monitor weekly activity.
- Track total habit completions.
- View consistency statistics.
- Identify your most consistent habit.
- Monitor XP, coins and level progression.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React.js | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive UI |
| Next.js API Routes | Backend API development |
| PostgreSQL | Relational database |
| Prisma ORM | Database management |
| Auth.js (NextAuth.js) | Authentication |
| bcryptjs | Password hashing |

---

## 📂 Project Structure

```text
GrowDay/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── register/
│   │   ├── habits/
│   │   ├── achievements/
│   │   └── analytics/
│   │
│   ├── dashboard/
│   │   ├── achievements/
│   │   ├── analytics/
│   │   └── history/
│   │
│   ├── login/
│   ├── signup/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
│
├── lib/
│   └── prisma.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── auth.ts
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run GrowDay locally.

### 1. Clone the repository

```bash
git clone https://github.com/chaitraligavade/GrowDay.git
```

### 2. Navigate to the project directory

```bash
cd GrowDay
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Use `.env.example` as a reference and configure:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/growday_db"
AUTH_SECRET="your-generated-secret"
```

Replace the placeholders with your own PostgreSQL credentials and a securely generated Auth.js secret.

**Never commit your actual `.env` file or expose database credentials.**

### 5. Set up the database

- Install PostgreSQL.
- Create a database named `growday_db`.
- Configure the `DATABASE_URL` in your `.env` file.

Run the Prisma migration command:

```bash
npx prisma migrate dev
```

Generate the Prisma Client if required:

```bash
npx prisma generate
```

### 6. Start the development server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## 🏗️ Production Build

To create an optimized production build:

```bash
npm run build
```

To start the production server:

```bash
npm run start
```

---

## 🚀 Future Enhancements

The following features are planned for future versions:

- Interactive Garden Evolution 🌻
- Virtual Garden Pet 🐾
- Garden Shop 🛍️
- Daily Challenges and Special Rewards
- Smart Habit Reminders
- More Customization Options

---

## 🎯 Project Objective

GrowDay was developed to explore full-stack web development while creating a more engaging approach to personal productivity and habit formation.

This project provided practical experience in:

- Full-stack application development.
- REST API development.
- Database design and integration.
- User authentication and authorization.
- State management and interactive UI development.
- Gamification and progress tracking.

---

## 👩‍💻 Developer

**Chaitrali Gavade**

GitHub: [@chaitraligavade](https://github.com/chaitraligavade)

Project Repository: [GrowDay](https://github.com/chaitraligavade/GrowDay)

---

🌱 **A little progress every day can lead to something beautiful.**

**Grow your habits. Grow your garden!** 🌻