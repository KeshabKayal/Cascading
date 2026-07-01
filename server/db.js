/**
 * db.js — Cascading-Constraint Secure Vault
 *
 * Database connection pooling configuration.
 * Uses a managed connection pool (mysql2.createPool) to enforce strict resource
 * limits and reuse persistent connections, eliminating per-request connection
 * overhead and preventing connection exhaustion under concurrent load.
 */
const mysql = require('mysql2');

// Strict database connection pool — limits concurrent connections and queues surplus requests
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',       // Replace with your MySQL username
  password: 'mysqlpassword',       // Replace with your MySQL password
  database: 'PasswordManager'  // Replace with your database name
});

const promisePool = pool.promise();

module.exports = promisePool;
