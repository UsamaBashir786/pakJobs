// assets/js/utils.js - Utility Functions

// ============= DOM HELPERS =============

// Shorthand for querySelector
function $(selector) {
    return document.querySelector(selector);
}

// Shorthand for querySelectorAll
function $$(selector) {
    return document.querySelectorAll(selector);
}

// ============= TOAST NOTIFICATIONS =============

function toast(message, type = 'info', duration = 3000) {
    const container = $('#toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = getToastIcon(type);
    toast.innerHTML = `
        <i class="${icon}"></i>
        <span>${message}</span>
        <button class="toast-close">&times;</button>
    `;
    
    container.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
        removeToast(toast);
    });
    
    // Auto remove
    setTimeout(() => removeToast(toast), duration);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

function removeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
}

function getToastIcon(type) {
    const icons = {
        success: 'fas fa-check-circle',
        danger: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    return icons[type] || icons.info;
}

// ============= LOADER =============

function showLoader() {
    let loader = $('#loader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'loader';
        loader.className = 'loader';
        loader.innerHTML = '<div class="spinner"></div>';
        document.body.appendChild(loader);
    }
    loader.style.display = 'flex';
}

function hideLoader() {
    const loader = $('#loader');
    if (loader) {
        loader.style.display = 'none';
    }
}

// ============= MODAL DIALOGS =============

function showModal(title, content, buttons = []) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    const buttonsHtml = buttons.map(btn => 
        `<button class="btn btn-${btn.type || 'secondary'}" data-action="${btn.action}">${btn.text}</button>`
    ).join('');
    
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">${content}</div>
            <div class="modal-footer">
                ${buttonsHtml}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close handlers
    modal.querySelector('.modal-close').addEventListener('click', () => closeModal(modal));
    modal.querySelector('.modal-overlay').addEventListener('click', () => closeModal(modal));
    
    // Button handlers
    buttons.forEach(btn => {
        if (btn.onClick) {
            modal.querySelector(`[data-action="${btn.action}"]`).addEventListener('click', () => {
                btn.onClick();
                if (btn.closeAfter !== false) closeModal(modal);
            });
        }
    });
    
    setTimeout(() => modal.classList.add('show'), 10);
    
    return modal;
}

function closeModal(modal) {
    modal.classList.remove('show');
    setTimeout(() => modal.remove(), 300);
}

function confirm(message) {
    return new Promise(resolve => {
        showModal('Confirm', message, [
            { text: 'Cancel', type: 'secondary', action: 'cancel', onClick: () => resolve(false) },
            { text: 'Confirm', type: 'primary', action: 'confirm', onClick: () => resolve(true) }
        ]);
    });
}

// ============= FORM HELPERS =============

function serializeForm(form) {
    const formData = new FormData(form);
    return Object.fromEntries(formData.entries());
}

function resetForm(form) {
    form.reset();
    form.querySelectorAll('.error').forEach(el => el.remove());
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
}

function showFieldError(fieldId, message) {
    const field = $(`#${fieldId}`);
    if (!field) return;
    
    field.classList.add('is-invalid');
    
    let error = field.nextElementSibling;
    if (!error || !error.classList.contains('error')) {
        error = document.createElement('div');
        error.className = 'error text-danger';
        field.parentNode.insertBefore(error, field.nextSibling);
    }
    error.textContent = message;
}

function clearFieldErrors(form) {
    form.querySelectorAll('.error').forEach(el => el.remove());
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
}

// ============= DATA FORMATTING =============

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function formatDateShort(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }

    return 'Just now';
}

function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
}

// ============= STRING HELPERS =============

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function truncate(str, length = 100) {
    if (str.length <= length) return str;
    return str.substring(0, length) + '...';
}

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

// ============= URL HELPERS =============

function getUrlParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function setUrlParam(param, value) {
    const url = new URL(window.location);
    url.searchParams.set(param, value);
    window.history.pushState({}, '', url);
}

function removeUrlParam(param) {
    const url = new URL(window.location);
    url.searchParams.delete(param);
    window.history.pushState({}, '', url);
}

// ============= VALIDATION =============

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validateUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

function validatePhone(phone) {
    const regex = /^\+?[\d\s\-\(\)]{10,}$/;
    return regex.test(phone);
}

// ============= STORAGE HELPERS =============

function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('Storage error:', error);
        return false;
    }
}

function getFromStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Storage error:', error);
        return defaultValue;
    }
}

function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('Storage error:', error);
        return false;
    }
}

// ============= DEBOUNCE & THROTTLE =============

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============= COPY TO CLIPBOARD =============

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        toast('Copied to clipboard!', 'success');
        return true;
    } catch (error) {
        console.error('Copy failed:', error);
        toast('Failed to copy', 'danger');
        return false;
    }
}

// ============= SCROLL HELPERS =============

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToElement(selector) {
    const element = $(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ============= IMAGE HELPERS =============

function previewImage(input, previewElement) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewElement.src = e.target.result;
            previewElement.style.display = 'block';
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// ============= EXPORT FOR USE IN OTHER FILES =============

window.utils = {
    $,
    $$,
    toast,
    showLoader,
    hideLoader,
    showModal,
    closeModal,
    confirm,
    serializeForm,
    resetForm,
    showFieldError,
    clearFieldErrors,
    formatDate,
    formatDateShort,
    timeAgo,
    formatCurrency,
    formatNumber,
    escapeHtml,
    truncate,
    slugify,
    getUrlParam,
    setUrlParam,
    removeUrlParam,
    validateEmail,
    validateUrl,
    validatePhone,
    saveToStorage,
    getFromStorage,
    removeFromStorage,
    debounce,
    throttle,
    copyToClipboard,
    scrollToTop,
    scrollToElement,
    previewImage
};