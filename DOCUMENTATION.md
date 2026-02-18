# CRM Backend - Project Documentation

A professional, multi-tenant CRM backend built with Node.js, Express, and MongoDB.

## 🚀 Overview
This system provides high-security data isolation between different organizations. Admins can manage users, customers, and multiple company profiles under a single account.

---

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Security**: JWT, BcryptJS, Express-Validator
- **Development**: Nodemon, Dotenv

---

## 🔐 Security & Data Management

### 1. Multi-Tenant Data Isolation
Each organization has a unique `organizationId`. Every data request is automatically filtered by this ID based on the logged-in user's profile. Users **cannot** access data from other companies.

### 2. Input Sanitization (XSS Protection)
All incoming string data (names, addresses, etc.) is sanitized using `.escape()`. This prevents Cross-Site Scripting (XSS) attacks by converting HTML tags into safe entities.

### 3. Route Validation
Professional-grade validation is applied to every endpoint:
- **Strong Passwords**: Min 6 chars, 1 Uppercase, 1 Number, 1 Symbol.
- **Async Email Checks**: Instantly checks if an email is taken before saving.
- **ID Validation**: Ensures all URL `:id` parameters (ObjectId) are valid before querying the DB.

---

## 📡 API Reference

### 🏗️ Authentication (`/auth`)
| Method | Endpoint | Description | Public? |
| :--- | :--- | :--- | :--- |
| POST | `/register` | Register new admin + organization | Yes |
| POST | `/login` | User login (returns JWT token) | Yes |

### 🏢 Organizations (`/organizations`)
| Method | Endpoint | Description | Token? |
| :--- | :--- | :--- | :--- |
| POST | `/create` | Create a secondary organization | Yes |
| GET | `/` | Get all organizations linked to your email | Yes |
| GET | `/:id` | Get details of a specific organization | Yes |
| PUT | `/:id` | Update organization details | Yes |

### 👥 Users (`/users`)
| Method | Endpoint | Description | Token? |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all users in your organization | Yes |
| GET | `/:id` | Get user details | Yes |
| PUT | `/:id` | Update user info | Yes |
| DELETE| `/:id` | Delete user (Admin only) | Yes |

### 🤝 Customers (`/customers`)
| Method | Endpoint | Description | Token? |
| :--- | :--- | :--- | :--- |
| POST | `/create` | Add a new customer | Yes |
| GET | `/` | List all organization customers | Yes |
| GET | `/:id` | Get customer details | Yes |
| PUT | `/:id` | Update customer info | Yes |
| DELETE| `/:id` | Delete customer | Yes |

---

## ⚙️ Setup & Running
1. **Env Setup**: Create a `.env` file with `MONGODB_URI`, `JWT_SECRET`, and `PORT`.
2. **Install**: `npm install`
3. **Run**: `npm start` (using nodemon)

---

## ✨ Advanced Features
- **Smart Creation**: When creating a secondary organization, leave the email empty to automatically use your login email.
- **Flexible Ownership**: One admin can own and switch between multiple companies using the same email address.
