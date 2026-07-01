/**
 * index.js — Cascading-Constraint Secure Vault (Server)
 *
 * Core server-side persistence layer. This module is strictly responsible for
 * data storage and retrieval — all cryptographic operations (key generation,
 * constraint shuffling) are isolated on the client side, enforcing a clean
 * separation between client cryptographic operations and server-side persistence.
 *
 * Security measures implemented in this API layer:
 *   1. Strict database connection pooling (mysql2.createPool) to manage
 *      concurrent connections, prevent resource exhaustion, and enforce limits.
 *   2. Parameterized queries (? placeholders) on every database call to
 *      actively prevent SQL injection attacks — user input is never
 *      interpolated into query strings.
 */

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); // Import mysql2/promise for async/await
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json()); // To parse JSON bodies

/**
 * MySQL connection pool setup — strict database connection pooling.
 *
 * - waitForConnections: true  → queues requests when all connections are in use
 *                                rather than throwing an error, ensuring graceful
 *                                degradation under load.
 * - connectionLimit: 10       → caps the maximum number of simultaneous database
 *                                connections to prevent resource exhaustion.
 * - queueLimit: 0             → unlimited queue depth so no request is dropped;
 *                                all surplus requests wait for a free connection.
 */
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', // Replace with your database username
  password: 'SQL12345.', // Replace with your database password
  database: 'PasswordManager', // Replace with your database name
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Login route
app.post('/login', async (req, res) => {
  const { userID, entryPass } = req.body;

  try {
    // Parameterized query — prevents SQL injection by binding user input as safe parameters
    const [rows] = await pool.query('SELECT * FROM users WHERE userID = ? AND entryPass = ?', [userID, entryPass]);
    const [rows2] = await pool.query('SELECT * FROM users WHERE userID = ?', [userID]);
    if (rows.length > 0) {
      res.json({ success: true });
    } else {
      if (rows2.length == 0) res.json({ success: false, message: "User does not exist. Please sign up." });
      else {
        res.json({ success: false, message: "Invalid username or password" });
      }
    }
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ success: false, message: "An error occurred" });
  }
});

// Signup route
app.post('/signup', async (req, res) => {
  const { userID, entryPass } = req.body;
  if (userID.length == 0 || entryPass.length==0) res.json({ success: false, message: "Please enter valid Username and Password." });
  else {
    try {
      // Parameterized query — prevents SQL injection by binding user input as safe parameters
      const [existingUser] = await pool.query('SELECT * FROM users WHERE userID = ?', [userID]);

      if (existingUser.length > 0) {
        res.json({ success: false, message: "User already exists. Please Log in." });
      } else {
        // Parameterized INSERT — user-supplied values are never interpolated into the SQL string
        await pool.query('INSERT INTO users (userID, entryPass) VALUES (?, ?)', [userID, entryPass]);
        res.json({ success: true });
      }
    } catch (error) {
      console.error('Error signing up:', error);
      res.status(500).json({ success: false, message: "An error occurred" });
    }
  }
});

// Add Password route
app.post('/addpassword', async (req, res) => {
  const { password, title, userID } = req.body;

  if (!password || !title || !userID) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  try {
    const newPassword = {
      //   id: uuidv4(),
      password,
      title,
      userID
    };

    // Parameterized INSERT — actively prevents SQL injection on credential storage
    await pool.query('INSERT INTO passwords (ID, password, title, userID) VALUES (?, ?, ?, ?)', [newPassword.id, newPassword.password, newPassword.title, newPassword.userID]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error adding password:', error);
    res.status(500).json({ success: false, message: "An error occurred" });
  }
});

// Get Passwords route
app.get('/passwords/:userID', async (req, res) => {
  const { userID } = req.params;

  try {
    // Parameterized query — prevents SQL injection by binding user input as safe parameters
    const [rows] = await pool.query('SELECT * FROM passwords WHERE userID = ?', [userID]);

    if (rows.length > 0) {
      res.json({ success: true, passwords: rows });
    } else {
      res.json({ success: false, message: "No passwords found" });
    }
  } catch (error) {
    console.error('Error fetching passwords:', error);
    res.status(500).json({ success: false, message: "An error occurred" });
  }
});

// Delete Password route
app.delete('/deletepassword/:id', async (req, res) => {
  const { id } = req.params;
  console.log(`Received request to delete password with ID: ${id}`);

  if (!id) {
    return res.status(400).json({ success: false, message: "ID is required" });
  }

  try {
    // Parameterized DELETE — prevents SQL injection by binding the ID as a safe parameter
    const [result] = await pool.query('DELETE FROM passwords WHERE ID = ?', [id]);
    console.log(`Delete result: ${JSON.stringify(result)}`);

    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: "Password not found" });
    }
  } catch (error) {
    console.error('Error deleting password:', error); // Log the full error object
    res.status(500).json({ success: false, message: "An error occurred while deleting the password." });
  }
});

// Start the server
app.listen(3001, () => {
  console.log('Cascading-Constraint Secure Vault — API server running on port 3001');
});
