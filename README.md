# 🔐 Cascading-Constraint Secure Vault

A robust client-server architecture for secure credential management and key generation. Engineered with strict separation between client-side cryptographic operations and core server-side persistence, featuring an advanced generation engine and hardened API security.

![Cascading-Constraint Secure Vault](https://img.shields.io/badge/Status-Active-green)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MySQL](https://img.shields.io/badge/Database-MySQL-orange)

## 🏗️ Architecture

### Client-Server Separation
The application enforces a strict separation between **client-side cryptographic operations** and **server-side persistence**:

- **Client (React)**: Handles all key generation, constraint shuffling (Fisher-Yates), and session management. No raw credentials traverse the wire unnecessarily.
- **Server (Express/Node.js)**: Responsible solely for data persistence — storing and retrieving credentials via a secured API layer with connection pooling and parameterized queries.

### Security Pillars

| Pillar | Implementation | Location |
|--------|---------------|----------|
| **Unbiased Key Generation** | Fisher-Yates (Knuth) shuffle on constraint-seeded keys | `client/src/PasswordGenerator.js` |
| **SQL Injection Prevention** | Parameterized queries (`?` placeholders) on every DB call | `server/index.js` |
| **Connection Pooling** | `mysql2.createPool()` with strict `connectionLimit` | `server/index.js`, `server/db.js` |
| **Session Persistence** | Localized storage (`localStorage`) — zero server round-trips | `client/src/App.js`, `client/src/login.js` |

## ✨ Features

### 🔑 Credential Management
- **Add Credentials**: Store passwords with custom titles/descriptions
- **View Saved Credentials**: Display all stored credentials in an organized list
- **Delete Credentials**: Remove credentials with confirmation dialog
- **User Authentication**: Secure login and signup system

### 🎲 Secure Key Generation Engine
- **Cascading Constraints**: Character-class constraints (uppercase, lowercase, digits, symbols) are seeded first, guaranteeing inclusion
- **Fisher-Yates Shuffle**: Eliminates positional bias from constraint seeding via an unbiased permutation algorithm
- **Configurable Length**: Generate secure keys from **8–40 characters**
- **Copy to Clipboard**: One-click copy functionality
- **Live Preview**: Real-time key generation as you adjust settings

### 🎨 User Interface
- **Modern Design**: Clean, intuitive interface with dark theme
- **Video Background**: Dynamic background video for visual appeal
- **Responsive Layout**: Works on various screen sizes
- **Navigation**: Seamless routing between different sections
- **User Feedback**: Success/error messages for all actions

## 🛠️ Technology Stack

### Frontend
- **React.js** (18.3.1) — User interface library
- **React Router DOM** — Client-side routing
- **Axios** — HTTP client for API requests
- **CSS3** — Styling and animations

### Backend
- **Node.js** — JavaScript runtime
- **Express.js** — Web application framework
- **MySQL2** — Database driver with promise support and connection pooling
- **CORS** — Cross-origin resource sharing
- **UUID** — Unique identifier generation

### Database
- **MySQL** — Relational database management system

## 📁 Project Structure

```
Cascading-Constraint-Secure-Vault/
├── client/                          # React frontend (cryptographic operations)
│   ├── public/
│   │   ├── websiteBackground.mp4
│   │   └── ...
│   ├── src/
│   │   ├── App.js                  # Application shell & session persistence
│   │   ├── login.js                # Authentication with localized storage
│   │   ├── PasswordGenerator.js    # Key generation engine (Fisher-Yates)
│   │   ├── ShowSavedPasswords.js   # Credential display
│   │   └── *.css                   # Styling files
│   └── package.json
├── server/                          # Node.js backend (persistence layer)
│   ├── index.js                    # API routes with parameterized queries
│   ├── db.js                       # Connection pool configuration
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MySQL** (v8.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/Keshabkayal/cascading.git
cd cascading
```

### 2. Database Setup
Create a MySQL database and tables:

```sql
-- Create database
CREATE DATABASE PasswordManager;
USE PasswordManager;

-- Create users table
CREATE TABLE users (
    userID VARCHAR(255) PRIMARY KEY,
    entryPass VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create passwords table
CREATE TABLE passwords (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    password VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    userID VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userID) REFERENCES users(userID) ON DELETE CASCADE
);
```

### 3. Backend Setup
```bash
cd server
npm install
```

Update database credentials in `server/index.js`:
```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'your_mysql_username',     // Update this
  password: 'your_mysql_password', // Update this
  database: 'PasswordManager',
  // Connection pooling — strict limits enforced
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

Start the backend server:
```bash
npm start
# or
node index.js
```
Server will run on `http://localhost:3001`

### 4. Frontend Setup
```bash
cd ../client
npm install
npm start
```
Application will open at `http://localhost:3000`

## 🔧 API Endpoints

All endpoints use **parameterized queries** to prevent SQL injection.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/login` | User authentication |
| POST | `/signup` | User registration |
| POST | `/addpassword` | Store new credential |
| GET | `/passwords/:userID` | Retrieve user's credentials |
| DELETE | `/deletepassword/:id` | Delete specific credential |

## 🎯 Usage

### Getting Started
1. **Sign Up**: Create a new account with username and password
2. **Log In**: Access your account using your credentials
3. **Add Credentials**: Store passwords with descriptive titles
4. **Generate Secure Keys**: Create strong keys using the generation engine
5. **Manage Credentials**: View, copy, or delete stored credentials

### Key Generation Engine Options
- **Length Slider**: Adjust key length (8–40 characters)
- **Numbers Checkbox**: Include numeric characters (0-9)
- **Special Characters**: Include symbols (!@#$%^&*)
- **Copy Button**: Copy generated key to clipboard

## ⚠️ Security Considerations

> **Important**: This is a demonstration project and should not be used for storing real passwords without implementing proper security measures.

### Current Limitations
- Passwords are stored in **plain text** (major security risk)
- No password hashing or encryption
- Basic authentication without JWT tokens
- No HTTPS implementation

### Recommended Improvements
- Implement password hashing (bcrypt)
- Add encryption for stored passwords
- Use JWT for authentication
- Implement HTTPS
- Add input validation and sanitization
- Implement rate limiting
- Add password strength validation

## 🚧 Development

### Running in Development
```bash
# Backend (Terminal 1)
cd server
npm start

# Frontend (Terminal 2)
cd client
npm start
```

### Environment Variables
Create a `.env` file in the server directory:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=PasswordManager
PORT=3001
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by the need for secure credential management
- Educational project for learning full-stack development

## 📞 Contact

**GitHub**: [@Keshabkayal](https://github.com/Keshabkayal)
**Repository**: [Cascading-Constraint-Secure-Vault](https://github.com/Keshabkayal/cascading)

---

⭐ **Star this repository if you found it helpful!**
