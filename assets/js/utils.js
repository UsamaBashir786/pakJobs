/* ========== DOM UTILITIES ========== */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* Event listener shortcut */
const on = (element, event, handler) => {
    element.addEventListener(event, handler);
};

/* ========== LOCAL STORAGE HELPERS ========== */
const saveJSON = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const loadJSON = (key, fallback = null) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
};

const removeJSON = (key) => {
    localStorage.removeItem(key);
};

/* ========== FETCH WRAPPER ========== */
const http = async (url, method = "GET", body = null) => {
    const options = {
        method,
        headers: { "Content-Type": "application/json" }
    };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

    return res.json();
};

/* ========== UI UTILITIES ========== */

/* Toast / Notification */
const toast = (msg, type = "success") => {
    const box = document.createElement("div");
    box.className = `toast toast-${type}`;
    box.textContent = msg;

    document.body.appendChild(box);

    setTimeout(() => {
        box.classList.add("show");
    }, 10);

    setTimeout(() => {
        box.classList.remove("show");
        setTimeout(() => box.remove(), 300);
    }, 3000);
};

/* Loader */
const showLoader = () => {
    if ($("#global-loader")) return;
    const loader = document.createElement("div");
    loader.id = "global-loader";
    loader.innerHTML = `<div class="spinner"></div>`;
    document.body.appendChild(loader);
};

const hideLoader = () => {
    const loader = $("#global-loader");
    if (loader) loader.remove();
};

/* ========== FORM VALIDATION ========== */
const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
};

const validateRequired = (value) => {
    return value.trim().length > 0;
};

/* Show error */
const showError = (input, message) => {
    const parent = input.parentElement;
    let error = parent.querySelector(".error-msg");

    if (!error) {
        error = document.createElement("div");
        error.className = "error-msg";
        parent.appendChild(error);
    }

    error.textContent = message;
    input.classList.add("input-error");
};

/* Clear errors */
const clearError = (input) => {
    const parent = input.parentElement;
    const error = parent.querySelector(".error-msg");
    if (error) error.remove();
    input.classList.remove("input-error");
};

/* ========== RANDOM UTILITIES ========== */
const randomID = (length = 8) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const randomNumber = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

/* ========== ANIMATION TRIGGER ========== */
const animateCSS = (element, animation) =>
    new Promise((resolve) => {
        element.classList.add("animated", animation);

        element.addEventListener("animationend", () => {
            element.classList.remove("animated", animation);
            resolve();
        });
    });

/* ========== SCROLL HELPERS ========== */
const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

const scrollToElement = (el) => {
    el.scrollIntoView({ behavior: "smooth" });
};

/* ========== DEBOUNCE + THROTTLE ========== */
const debounce = (func, delay = 300) => {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
};

const throttle = (func, limit = 300) => {
    let lastCall = 0;
    return function (...args) {
        const now = Date.now();
        if (now - lastCall >= limit) {
            lastCall = now;
            func.apply(this, args);
        }
    };
};
