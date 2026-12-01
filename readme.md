
# 🏪 Store Rating Platform – Backend

A RESTful backend application for a Store Rating Platform, built using **Node.js, Express.js, Prisma ORM, and MySQL**.

The application provides secure authentication, role-based authorization, store management, user management, and a rating system through RESTful APIs.

## 🔗 Related Repository

**Frontend:** [store_rating_frontend](https://github.com/AyaanPathan-codes/store_rating_frontend)

**Backend:** [store_rating](https://github.com/AyaanPathan-codes/store_rating)

## ✨ Features

### 🔐 Authentication & Authorization

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control (RBAC).
- Protected API endpoints.
- Password update functionality.

### 👨‍💻 Admin Management

- View platform statistics.
- Manage users and their roles.
- Create users with different roles.
- Create and manage stores.
- Assign store owners.
- Search, filter, and sort users and stores.
- View individual user details.

### 👤 User Functionality

- Browse available stores.
- Search stores by name and address.
- View average store ratings.
- Submit ratings between 1 and 5.
- Update previously submitted ratings.

### 🏬 Store Owner Functionality

- Access a dedicated owner dashboard.
- View their store's average rating.
- View users who rated their store.
- View individual ratings.
- Sort rating information.

## 🛠️ Tech Stack

| Technology      | Purpose                      |
| --------------- | ---------------------------- |
| Node.js         | JavaScript runtime           |
| Express.js 5    | REST API framework           |
| Prisma ORM 7    | Database ORM                 |
| MySQL / MariaDB | Relational database          |
| MariaDB Adapter | Prisma database connectivity |
| JWT             | Authentication               |
| bcrypt          | Password hashing             |
| Zod             | Request validation           |
| dotenv          | Environment configuration    |
| Nodemon         | Development server           |

## 🏗️ Project Structure

```text
store_rating/
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
│
├── scripts/
│   ├── api-test.mjs
│   └── reset-admin.mjs
│
├── src/
│   ├── config/
│   │   └── index.js
│   │
│   ├── controllers/
│   │
│   ├── lib/
│   │   └── prisma.js
│   │
│   ├── middleware/
│   │
│   ├── routes/
│   │
│   ├── validators/
│   │
│   ├── app.js
│   └── server.js
│
├── .gitignore
├── .env
├── package.json
├── package-lock.json
├── prisma.config.js
└── README.md
```

## 🗄️ Database Design

The application uses three primary database models.

### 1. User

Stores user information and authentication details.

| Field        | Description           |
| ------------ | --------------------- |
| id           | Unique user ID        |
| name         | User's full name      |
| email        | Unique email address  |
| passwordHash | Hashed password       |
| address      | User address          |
| role         | ADMIN, USER, OWNER    |
| createdAt    | Account creation date |
| updatedAt    | Last update date      |

### 2. Store

Stores information about registered stores.

| Field     | Description          |
| --------- | -------------------- |
| id        | Unique store ID      |
| name      | Store name           |
| email     | Unique store email   |
| address   | Store address        |
| ownerId   | Assigned store owner |
| createdAt | Creation date        |
| updatedAt | Last update date     |

### 3. Rating

Stores ratings submitted by users.

| Field     | Description                   |
| --------- | ----------------------------- |
| id        | Unique rating ID              |
| userId    | User who submitted the rating |
| storeId   | Store being rated             |
| rating    | Rating value (1–5)           |
| createdAt | Rating creation date          |
| updatedAt | Last update date              |

### Database Relationships

- One user can own a store.
- One user can submit ratings for multiple stores.
- One store can receive ratings from multiple users.
- Each user can submit only one rating per store.
- Deleting a user or store cascades to its associated ratings.

## 🔑 User Roles

| Role  | Permissions                                   |
| ----- | --------------------------------------------- |
| ADMIN | Manage users, stores, and platform statistics |
| USER  | Browse stores and submit or update ratings    |
| OWNER | View store ratings and customer information   |

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MySQL or MariaDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AyaanPathan-codes/store_rating.git

cd store_rating
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the project root.

```env
PORT=5000

JWT_SECRET=your_secure_jwt_secret

CLIENT_URL=http://localhost:5173

DATABASE_URL="mysql://username:password@localhost:3306/store_rating"
```

Replace the database credentials with your actual MySQL/MariaDB configuration.

**Important:** Never commit your `.env` file or expose your JWT secret.

### 4. Generate Prisma Client

```bash
npm run db:generate
```

### 5. Run Database Migrations

```bash
npm run db:migrate
```

This creates or updates database tables according to the Prisma schema.

### 6. Seed the Database

```bash
npm run db:seed
```

The seed script creates sample users, stores, and ratings for testing.

### 7. Start the Development Server

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

## 📡 API Documentation

All API endpoints use the following base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint           | Description                | Access        |
| ------ | ------------------ | -------------------------- | ------------- |
| POST   | `/auth/login`    | Authenticate user          | Public        |
| POST   | `/auth/signup`   | Register a normal user     | Public        |
| GET    | `/auth/me`       | Get logged-in user details | Authenticated |
| PUT    | `/auth/password` | Update password            | Authenticated |

### Admin APIs

| Method | Endpoint             | Description                          |
| ------ | -------------------- | ------------------------------------ |
| GET    | `/admin/dashboard` | Get platform statistics              |
| GET    | `/admin/users`     | Get users with filtering and sorting |
| POST   | `/admin/users`     | Create a new user                    |
| GET    | `/admin/users/:id` | Get individual user details          |
| GET    | `/admin/stores`    | Get stores with average ratings      |
| POST   | `/admin/stores`    | Create a new store                   |

### Store APIs

| Method | Endpoint               | Description               | Access      |
| ------ | ---------------------- | ------------------------- | ----------- |
| GET    | `/stores`            | Browse stores and ratings | Normal User |
| PUT    | `/stores/:id/rating` | Submit or update a rating | Normal User |

### Store Owner APIs

| Method | Endpoint             | Description                      |
| ------ | -------------------- | -------------------------------- |
| GET    | `/owner/dashboard` | View store dashboard and ratings |

### Authentication Header

Protected endpoints require a JWT token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🧪 Testing

The project includes an API testing script.

Run:

```bash
npm run test:api
```

## 📊 Prisma Studio

Prisma Studio provides a graphical interface to inspect database records.

Run:

```bash
npm run db:studio
```

It allows you to inspect and manage:

- Users
- Stores
- Ratings

## 📜 Available NPM Scripts

| Command                    | Description              |
| -------------------------- | ------------------------ |
| `npm run dev`            | Start development server |
| `npm start`              | Start production server  |
| `npm run db:generate`    | Generate Prisma Client   |
| `npm run db:migrate`     | Run database migrations  |
| `npm run db:seed`        | Seed database            |
| `npm run db:studio`      | Open Prisma Studio       |
| `npm run test:api`       | Run API tests            |
| `npm run db:reset-admin` | Run admin reset utility  |

## 🔒 Security

- JWT-based authentication.
- Password hashing with bcrypt.
- Role-based authorization.
- Request validation using Zod.
- Protected API routes.
- Environment-based configuration.
- CORS configuration.

## 🎯 Key Learning Outcomes

This project demonstrates practical implementation of:

- RESTful API development.
- Node.js backend architecture.
- Express middleware.
- Authentication and authorization.
- Role-Based Access Control (RBAC).
- Relational database design.
- Prisma ORM and migrations.
- One-to-many and one-to-one relationships.
- Database constraints and indexing.
- API validation and error handling.
- Frontend and backend integration.

## 👨‍💻 Author

**Ayaan Pathan**

GitHub: [@AyaanPathan-codes](https://github.com/AyaanPathan-codes)

## 🔗 Frontend Repository

[Store Rating Frontend](https://github.com/AyaanPathan-codes/store_rating_frontend)

---

⭐ If you find this project useful, consider giving it a star!
