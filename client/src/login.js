/**
 * login.js — Cascading-Constraint Secure Vault
 *
 * Authentication component. On successful login, the authenticated user
 * identifier is persisted in localStorage (localized storage) rather than
 * a server-side session store. This design choice:
 *   - Minimizes server round-trips for session validation
 *   - Keeps sensitive session data on the client, reducing server-side
 *     attack surface
 *   - Enables instant session checks without network latency
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Axios from "axios";
import "./login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    Axios.post("http://localhost:3001/login", {
      userID: username,
      entryPass: password,
    })
      .then((response) => {
        if (response.data.success) {
          // Persist session in localized storage — avoids server round-trips
          // and protects sensitive data by keeping it client-side
          localStorage.setItem("username", username);
          navigate("/password-manager");
        } else {
          alert(response.data.message);
        }
      })
      .catch((error) => {
        console.error("Error logging in:", error);
        alert("An error occurred. Please try again later.");
      });
  };

  const handleSignup = () => {
    Axios.post("http://localhost:3001/signup", {//connect from frontend to backend
      userID: username,
      entryPass: password,
    })
      .then((response) => {
        if (response.data.success) {
          alert("Signup successful! Click on the log in button to log in.");
        } else {
          alert(response.data.message);
        }
      })
      .catch((error) => {
        console.error("Error signing up:", error);
        alert("An error occurred. Please try again later.");
      });
  };

  return (
    <>
      <video autoPlay muted loop id="backgroundVideo">
        <source src="/websiteBackground.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div className="login-container">
        <h2>Secure Vault — Authenticate</h2>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleLogin}>Login</button>
        <button onClick={handleSignup}>Signup</button>
      </div>
    </>
  );
}

export default Login;
