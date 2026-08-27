/**
 * Ateeqa Rehman — Portfolio interactions
 * Vanilla JavaScript only.
 */

const Portfolio = {
  headerOffset: 0,
  desktopBreakpoint: 900,

  init() {
    this.cache();
    this.nav.init();
    this.smoothScroll.init();
    this.contactForm.init();
    this.projectFilter.init();
  },

  cache() {
    this.header = document.querySelector(".site-header");
    this.updateHeaderOffset();
    window.addEventListener("resize", () => this.updateHeaderOffset());
  },

  updateHeaderOffset() {
    this.headerOffset = this.header ? this.header.offsetHeight : 0;
  },

  isDesktop() {
    return window.innerWidth >= this.desktopBreakpoint;
  },

  /* ---------- Mobile navigation ---------- */
  nav: {
    init() {
      this.toggle = document.querySelector(".nav-toggle");
      this.menu = document.querySelector(".site-nav");
      this.links = document.querySelectorAll(".nav-list a");
      this.logo = document.querySelector(".logo");

      if (!this.toggle || !this.menu) {
        return;
      }

      this.toggle.addEventListener("click", () => this.toggleMenu());

      this.links.forEach((link) => {
        link.addEventListener("click", () => this.closeMenu());
      });

      if (this.logo) {
        this.logo.addEventListener("click", () => this.closeMenu());
      }

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          this.closeMenu();
        }
      });

      window.addEventListener("resize", () => {
        if (Portfolio.isDesktop()) {
          this.closeMenu();
        }
      });

      window.addEventListener("scroll", () => {
        if (Portfolio.header) {
          Portfolio.header.classList.toggle("is-scrolled", window.scrollY > 8);
        }
        this.updateActiveLink();
      });
    },

    isOpen() {
      return this.toggle.getAttribute("aria-expanded") === "true";
    },

    toggleMenu() {
      if (this.isOpen()) {
        this.closeMenu();
      } else {
        this.openMenu();
      }
    },

    openMenu() {
      if (Portfolio.isDesktop()) {
        return;
      }

      this.toggle.setAttribute("aria-expanded", "true");
      this.toggle.setAttribute("aria-label", "Close menu");
      this.menu.classList.add("is-open");
    },

    closeMenu() {
      this.toggle.setAttribute("aria-expanded", "false");
      this.toggle.setAttribute("aria-label", "Open menu");
      this.menu.classList.remove("is-open");
    },

    updateActiveLink() {
      const sections = document.querySelectorAll("main section[id]");
      const scrollPos = window.scrollY + Portfolio.headerOffset + 24;
      let currentId = "home";

      sections.forEach((section) => {
        if (section.offsetTop <= scrollPos) {
          currentId = section.id;
        }
      });

      this.links.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("is-active", href === `#${currentId}`);
      });
    }
  },

  /* ---------- Smooth in-page navigation ---------- */
  smoothScroll: {
    init() {
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
          const id = anchor.getAttribute("href");

          if (!id || id === "#") {
            return;
          }

          const target = document.querySelector(id);

          if (!target) {
            return;
          }

          event.preventDefault();

          const top = target.getBoundingClientRect().top + window.scrollY - Portfolio.headerOffset;
          const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

          window.scrollTo({
            top,
            behavior: prefersReduced ? "auto" : "smooth"
          });

          if (id !== "#home") {
            target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
          }
        });
      });
    }
  },

  /* ---------- Contact form validation ---------- */
  contactForm: {
    init() {
      this.form = document.getElementById("contact-form");
      this.status = document.getElementById("form-status");

      if (!this.form) {
        return;
      }

      this.form.addEventListener("submit", (event) => this.handleSubmit(event));

      this.form.querySelectorAll("input, textarea").forEach((field) => {
        field.addEventListener("input", () => this.clearFieldError(field));
      });
    },

    handleSubmit(event) {
      event.preventDefault();

      const name = this.form.elements.name;
      const email = this.form.elements.email;
      const message = this.form.elements.message;

      this.clearAllErrors();
      this.clearStatus();

      let isValid = true;

      if (!name.value.trim()) {
        this.showFieldError(name, "Please enter your name.");
        isValid = false;
      }

      if (!email.value.trim()) {
        this.showFieldError(email, "Please enter your email address.");
        isValid = false;
      } else if (!this.isValidEmail(email.value.trim())) {
        this.showFieldError(email, "Please enter a valid email address.");
        isValid = false;
      }

      if (!message.value.trim()) {
        this.showFieldError(message, "Please write a message.");
        isValid = false;
      }

      if (!isValid) {
        this.setStatus("Please correct the highlighted fields and try again.", "error");
        const firstInvalid = this.form.querySelector(".is-invalid input, .is-invalid textarea");

        if (firstInvalid) {
          firstInvalid.focus();
        }

        return;
      }

      this.form.reset();
      this.setStatus("The form has been validated successfully. No message has been sent.", "success");
    },

    isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    },

    showFieldError(field, message) {
      const wrapper = field.closest(".form-field");
      const error = wrapper.querySelector(".field-error");

      wrapper.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");

      if (error) {
        error.textContent = message;
        field.setAttribute("aria-describedby", error.id);
      }
    },

    clearFieldError(field) {
      const wrapper = field.closest(".form-field");
      const error = wrapper.querySelector(".field-error");

      wrapper.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");

      if (error) {
        error.textContent = "";
      }

      this.clearStatus();
    },

    clearAllErrors() {
      this.form.querySelectorAll(".form-field").forEach((wrapper) => {
        const field = wrapper.querySelector("input, textarea");
        const error = wrapper.querySelector(".field-error");

        wrapper.classList.remove("is-invalid");

        if (field) {
          field.removeAttribute("aria-invalid");
        }

        if (error) {
          error.textContent = "";
        }
      });
    },

    setStatus(message, type) {
      this.status.textContent = message;
      this.status.classList.remove("is-success", "is-error");
      this.status.classList.add(type === "success" ? "is-success" : "is-error");
    },

    clearStatus() {
      this.status.textContent = "";
      this.status.classList.remove("is-success", "is-error");
    }
  },

  /* ---------- Project category filter ---------- */
  projectFilter: {
    init() {
      this.buttons = document.querySelectorAll(".filter-btn");
      this.cards = document.querySelectorAll(".project-card");

      if (!this.buttons.length || !this.cards.length) {
        return;
      }

      this.buttons.forEach((button) => {
        button.addEventListener("click", () => {
          this.filterBy(button.dataset.filter);
          this.updateActiveButton(button);
        });
      });
    },

    filterBy(category) {
      this.cards.forEach((card) => {
        const matches = category === "all" || card.dataset.category === category;
        card.classList.toggle("is-hidden", !matches);
      });
    },

    updateActiveButton(activeButton) {
      this.buttons.forEach((button) => {
        const isActive = button === activeButton;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Portfolio.init();
});
