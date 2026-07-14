'use strict';

/* =============================================
   EduVerse LMS — Form Validation
   validation.js — Regex-based validation, password
                    strength, real-time feedback
   ============================================= */

/* ----------------------------------------
   Validation Patterns
   ---------------------------------------- */
const ValidationPatterns = {
  email: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/,
  name: /^[a-zA-Z\s'\-]{2,50}$/,
  phone: /^\+?[\d\s\-()]{10,}$/,
  subject: /^.{3,100}$/,
  message: /^[\s\S]{10,1000}$/
};

const ValidationMessages = {
  email: {
    required: 'Email address is required.',
    invalid: 'Please enter a valid email address.'
  },
  password: {
    required: 'Password is required.',
    invalid: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.'
  },
  name: {
    required: 'Name is required.',
    invalid: 'Name must be 2-50 characters and contain only letters, spaces, hyphens, or apostrophes.'
  },
  confirmPassword: {
    required: 'Please confirm your password.',
    invalid: 'Passwords do not match.'
  },
  phone: {
    required: 'Phone number is required.',
    invalid: 'Please enter a valid phone number.'
  },
  subject: {
    required: 'Subject is required.',
    invalid: 'Subject must be between 3 and 100 characters.'
  },
  message: {
    required: 'Message is required.',
    invalid: 'Message must be at least 10 characters.'
  },
  terms: {
    required: 'You must agree to the Terms & Conditions.'
  }
};

/* ----------------------------------------
   FormValidator Class
   ---------------------------------------- */
class FormValidator {
  constructor(formSelector, config = {}) {
    this.form = document.querySelector(formSelector);
    if (!this.form) return;

    this.fields = config.fields || [];
    this.onSuccess = config.onSuccess || null;
    this.isSubmitting = false;

    this.init();
  }

  init() {
    this.fields.forEach(fieldConfig => {
      const input = this.form.querySelector(`[name="${fieldConfig.name}"]`);
      if (!input) return;

      input.addEventListener('input', () => {
        this.validateField(fieldConfig, input);

        if (fieldConfig.name === 'password') {
          this.updatePasswordStrength(input.value);
          const confirmInput = this.form.querySelector('[name="confirmPassword"]');
          if (confirmInput && confirmInput.value) {
            const confirmConfig = this.fields.find(f => f.name === 'confirmPassword');
            if (confirmConfig) this.validateField(confirmConfig, confirmInput);
          }
        }
      });

      input.addEventListener('blur', () => {
        this.validateField(fieldConfig, input);
      });
    });

    const toggleBtns = this.form.querySelectorAll('.form-group__toggle-password');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.form-group').querySelector('.form-group__input');
        if (!input) return;

        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';

        const icon = btn.querySelector('i');
        if (icon) {
          icon.className = isPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
        }
      });
    });

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  validateField(fieldConfig, input) {
    const { name, type, required } = fieldConfig;
    const value = type === 'checkbox' ? input.checked : input.value.trim();
    const group = input.closest('.form-group');
    const errorEl = group ? group.querySelector('.form-group__error') : null;

    if (required && !value) {
      this.showError(group, errorEl, ValidationMessages[name]?.required || 'This field is required.');
      return false;
    }

    if (type === 'checkbox') {
      if (required && !value) {
        this.showError(group, errorEl, ValidationMessages[name]?.required || 'This field is required.');
        return false;
      }
      this.clearError(group, errorEl);
      return true;
    }

    if (name === 'confirmPassword') {
      const passwordInput = this.form.querySelector('[name="password"]');
      if (passwordInput && value !== passwordInput.value) {
        this.showError(group, errorEl, ValidationMessages.confirmPassword.invalid);
        return false;
      }
      this.clearError(group, errorEl);
      return true;
    }

    const pattern = ValidationPatterns[name];
    if (pattern && value && !pattern.test(value)) {
      this.showError(group, errorEl, ValidationMessages[name]?.invalid || 'Invalid value.');
      return false;
    }

    if (value) {
      this.clearError(group, errorEl);
      if (group) group.classList.add('form-group--success');
    } else {
      this.clearError(group, errorEl);
    }

    return true;
  }

  showError(group, errorEl, message) {
    if (group) {
      group.classList.add('form-group--error');
      group.classList.remove('form-group--success');
    }
    if (errorEl) {
      errorEl.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    }
  }

  clearError(group, errorEl) {
    if (group) {
      group.classList.remove('form-group--error');
    }
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  validateAll() {
    let isValid = true;

    this.fields.forEach(fieldConfig => {
      const input = this.form.querySelector(`[name="${fieldConfig.name}"]`);
      if (!input) return;

      if (!this.validateField(fieldConfig, input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  getPasswordStrength(password) {
    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
    if (password.length >= 16) score++;

    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    if (score <= 5) return 'strong';
    return 'very-strong';
  }

  updatePasswordStrength(password) {
    const strengthBar = this.form.querySelector('.auth__strength-bar-fill');
    const strengthText = this.form.querySelector('.auth__strength-text');

    if (!strengthBar) return;

    if (!password) {
      strengthBar.style.width = '0';
      strengthBar.removeAttribute('data-strength');
      if (strengthText) strengthText.textContent = '';
      return;
    }

    const strength = this.getPasswordStrength(password);
    strengthBar.setAttribute('data-strength', strength);

    const labels = {
      'weak': 'Weak password',
      'medium': 'Fair password',
      'strong': 'Strong password',
      'very-strong': 'Very strong password'
    };

    const widths = {
      'weak': '25%',
      'medium': '50%',
      'strong': '75%',
      'very-strong': '100%'
    };

    strengthBar.style.width = widths[strength];

    if (strengthText) {
      strengthText.textContent = labels[strength];
    }
  }

  showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <i class="toast__icon fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
      <span class="toast__message">${message}</span>
      <button class="toast__close" aria-label="Close"><i class="fas fa-times"></i></button>
    `;

    document.body.appendChild(toast);

    toast.querySelector('.toast__close').addEventListener('click', () => toast.remove());
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 5000);
  }

  handleSubmit() {
    if (this.isSubmitting) return;

    const isValid = this.validateAll();

    if (!isValid) {
      const firstError = this.form.querySelector('.form-group--error .form-group__input');
      if (firstError) {
        firstError.focus();
        firstError.closest('.form-group').classList.add('shake');
        setTimeout(() => {
          firstError.closest('.form-group').classList.remove('shake');
        }, 600);
      }
      return;
    }

    this.isSubmitting = true;
    const submitBtn = this.form.querySelector('[type="submit"], .auth__submit-btn, .btn--primary');

    if (submitBtn) {
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        this.isSubmitting = false;

        if (this.onSuccess) {
          this.onSuccess();
        } else {
          this.showToast('Form submitted successfully! 🎉', 'success');
          this.form.reset();

          this.form.querySelectorAll('.form-group--success').forEach(g => {
            g.classList.remove('form-group--success');
          });

          const strengthBar = this.form.querySelector('.auth__strength-bar-fill');
          if (strengthBar) {
            strengthBar.style.width = '0';
            strengthBar.removeAttribute('data-strength');
          }
          const strengthText = this.form.querySelector('.auth__strength-text');
          if (strengthText) strengthText.textContent = '';
        }
      }, 1500);
    }
  }
}

/* ----------------------------------------
   Initialize Form Validators
   ---------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  /* Login Form */
  new FormValidator('#loginForm', {
    fields: [
      { name: 'email', type: 'text', required: true },
      { name: 'password', type: 'text', required: true }
    ],
    onSuccess: () => {
      const toast = document.createElement('div');
      toast.className = 'toast toast--success';
      toast.innerHTML = `
        <i class="toast__icon fas fa-check-circle"></i>
        <span class="toast__message">Login successful! Redirecting...</span>
        <button class="toast__close" aria-label="Close"><i class="fas fa-times"></i></button>
      `;
      document.body.appendChild(toast);
      toast.querySelector('.toast__close').addEventListener('click', () => toast.remove());
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
        window.location.href = 'index.html';
      }, 2000);
    }
  });

  /* Register Form */
  new FormValidator('#registerForm', {
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'email', type: 'text', required: true },
      { name: 'password', type: 'text', required: true },
      { name: 'confirmPassword', type: 'text', required: true },
      { name: 'terms', type: 'checkbox', required: true }
    ],
    onSuccess: () => {
      const toast = document.createElement('div');
      toast.className = 'toast toast--success';
      toast.innerHTML = `
        <i class="toast__icon fas fa-check-circle"></i>
        <span class="toast__message">Account created successfully! Redirecting to login...</span>
        <button class="toast__close" aria-label="Close"><i class="fas fa-times"></i></button>
      `;
      document.body.appendChild(toast);
      toast.querySelector('.toast__close').addEventListener('click', () => toast.remove());
      setTimeout(() => {
        if (toast.parentNode) toast.remove();
        window.location.href = 'login.html';
      }, 2000);
    }
  });

  /* Contact Form */
  new FormValidator('#contactForm', {
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'email', type: 'text', required: true },
      { name: 'subject', type: 'text', required: true },
      { name: 'message', type: 'text', required: true }
    ]
  });
});
