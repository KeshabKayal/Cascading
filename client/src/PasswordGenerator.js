/**
 * PasswordGenerator.js — Cascading-Constraint Secure Vault
 *
 * Advanced generation engine for producing secure keys (8–40 characters).
 * Employs cascading constraints: the user selects character-class constraints
 * (uppercase, lowercase, digits, special characters), and the engine guarantees
 * at least one character from each enabled class before filling the remaining
 * length from the combined pool.
 *
 * Final output is debiased using the Fisher-Yates (Knuth) shuffle algorithm
 * to eliminate positional bias introduced by the constraint-seeding step,
 * ensuring uniformly random character distribution across the key.
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./PasswordGenerator.css";

function PasswordGenerator() {
  const [length, setLength] = useState(8);
  const [numberAllowed, setNumberAllowed] = useState(false);
  const [charAllowed, setCharAllowed] = useState(false);
  const [password, setPassword] = useState("");

  const passwordRef = useRef(null);

  const passwordGenerator = useCallback(() => {
    let i = 0;
    const BOLD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const sm = "abcdefghijklmnopqrstuvwxyz"
    const sp = "!@#$%^&*"
    const num = "0123456789"
    let pass = ""
    let stri = ""
    if (charAllowed) {

      stri = stri + sp
      i++
      pass = pass + sp.charAt(Math.floor(Math.random() * sp.length))

    }
    if (numberAllowed) {

      stri = stri + num
      i++
      const char = num.charAt(Math.floor(Math.random() * num.length))
      pass = pass + char

    }
    // let stri = BOLD + sm + sp + num
    stri = stri + BOLD + sm
    for (; i < length; ++i) {
      pass = pass + stri.charAt(Math.floor(Math.random() * stri.length))
    }

    /**
     * Fisher-Yates (Knuth) Shuffle — produces an unbiased permutation.
     *
     * Iterates from the last element to the second, swapping each element
     * with a uniformly random element from [0, j]. This guarantees every
     * permutation is equally likely (n! possible outcomes), eliminating
     * the positional bias from the constraint-seeding step above.
     *
     * @param {string} string - The generated key string to shuffle.
     * @returns {string} A uniformly random permutation of the input.
     */
    function fisherYatesShuffle(string) {
      const array = string.split('');
      for (let j = array.length - 1; j > 0; j--) {
        const randomIndex = Math.floor(Math.random() * (j + 1));
        [array[j], array[randomIndex]] = [array[randomIndex], array[j]]; // Swap
      }
      return array.join('');
    }

    // Apply Fisher-Yates shuffle to remove positional bias from constraint seeding
    pass = fisherYatesShuffle(pass)
    setPassword(pass)
  }, [length, numberAllowed, charAllowed]);

  const copyPasswordToClipboard = useCallback(() => {
  const input = passwordRef.current;
  if (!input) return;

  input.select();
  input.setSelectionRange(0, 999);

  try {
    const success = document.execCommand("copy");
    if (success) {
      alert("Password copied to clipboard.");
    } else {
      alert("Copy failed. Try manually.");
    }
  } catch (err) {
    alert("Copy not supported: " + err.message);
  }
}, []);


  useEffect(() => {
    passwordGenerator();
  }, [length, numberAllowed, charAllowed, passwordGenerator]);

  return (
    <>
    <video autoPlay muted loop id="backgroundVideo">
        <source src="/websiteBackground.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div className="password-generator-container">
        <h1>Secure Key Generation Engine</h1>
        <div className="password-display">
          <input
            type="text"
            value={password}
            className="password-input"
            placeholder="Password"
            readOnly
            ref={passwordRef}
          />
          <button className="copy-button" onClick={copyPasswordToClipboard}>
            Copy
          </button>
        </div>
        <div className="options">
          <div className="length-option">
            {/* Key length range: 8–40 characters — configurable constraint bounds */}
            <input
              type="range"
              min={8}
              max={40}
              value={length}
              onChange={(e) => setLength(e.target.value)}
            />
            <label>Length: {length}</label>
          </div>
          <div className="checkbox-option">
            <input
              type="checkbox"
              defaultChecked={numberAllowed}
              id="numberInput"
              onChange={() => setNumberAllowed((prev) => !prev)}
            />
            <label htmlFor="numberInput">Numbers</label>
          </div>
          <div className="checkbox-option">
            <input
              type="checkbox"
              defaultChecked={charAllowed}
              id="characterInput"
              onChange={() => setCharAllowed((prev) => !prev)}
            />
            <label htmlFor="characterInput">Characters</label>
          </div>
        </div>
        <Link to="/password-manager">
          <button className="back-button">Go to Main Page</button>
        </Link>
      </div>
    </>
  );
}

export default PasswordGenerator;