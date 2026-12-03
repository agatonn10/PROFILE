/**
 * DAVID AGATÓN — PORTAFOLIO
 * Interacciones principales de la página.
 *
 * Módulos:
 * 01. Configuración y utilidades
 * 02. Tema claro / oscuro
 * 03. Navegación móvil
 * 04. Año del pie de página
 * 05. Animaciones al aparecer
 */

(() => {
  "use strict";

  /* ==================================================
     01. CONFIGURACIÓN Y UTILIDADES
     ================================================== */

  const SELECTORS = {
    themeButton: ".theme-toggle",
    themeIcon: ".theme-icon",
    themeLabel: ".theme-label",
    themeColor: 'meta[name="theme-color"]',
    menuButton: ".menu-toggle",
    navigation: ".nav-links",
    navigationLinks: ".nav-links a",
    year: "#year",
    reveal: ".reveal"
  };

  const THEME_STORAGE_KEY = "portfolio-theme";
  const DARK_THEME = "dark";
  const LIGHT_THEME = "light";

  const elements = {
    root: document.documentElement,
    themeButton: document.querySelector(SELECTORS.themeButton),
    themeIcon: document.querySelector(SELECTORS.themeIcon),
    themeLabel: document.querySelector(SELECTORS.themeLabel),
    themeColor: document.querySelector(SELECTORS.themeColor),
    menuButton: document.querySelector(SELECTORS.menuButton),
    navigation: document.querySelector(SELECTORS.navigation),
    year: document.querySelector(SELECTORS.year)
  };

  const getMediaQuery = (query) => {
    if (typeof window.matchMedia !== "function") return null;
    return window.matchMedia(query);
  };

  const listenToMediaQuery = (mediaQuery, callback) => {
    if (!mediaQuery) return;

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", callback);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(callback);
    }
  };

  const systemTheme = getMediaQuery("(prefers-color-scheme: dark)");
  const reducedMotion = getMediaQuery("(prefers-reduced-motion: reduce)");
  const desktopLayout = getMediaQuery("(min-width: 801px)");

  /* ==================================================
     02. TEMA CLARO / OSCURO
     ================================================== */

  const isValidTheme = (theme) =>
    theme === DARK_THEME || theme === LIGHT_THEME;

  const readSavedTheme = () => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      return isValidTheme(savedTheme) ? savedTheme : null;
    } catch (error) {
      return null;
    }
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      // El selector sigue funcionando aunque el almacenamiento esté bloqueado.
    }
  };

  const getPreferredTheme = () => {
    const savedTheme = readSavedTheme();

    if (savedTheme) return savedTheme;
    return systemTheme?.matches ? DARK_THEME : LIGHT_THEME;
  };

  const applyTheme = (theme) => {
    const selectedTheme = isValidTheme(theme) ? theme : LIGHT_THEME;
    const isDark = selectedTheme === DARK_THEME;

    elements.root.dataset.theme = selectedTheme;

    if (elements.themeButton) {
      elements.themeButton.setAttribute("aria-pressed", String(isDark));
      elements.themeButton.setAttribute(
        "aria-label",
        isDark ? "Activar modo claro" : "Activar modo oscuro"
      );
    }

    if (elements.themeIcon) {
      elements.themeIcon.textContent = isDark ? "☀" : "☾";
    }

    if (elements.themeLabel) {
      elements.themeLabel.textContent = isDark ? "Claro" : "Oscuro";
    }

    if (elements.themeColor) {
      elements.themeColor.setAttribute(
        "content",
        isDark ? "#0e1118" : "#f7f8fa"
      );
    }
  };

  const initializeTheme = () => {
    applyTheme(getPreferredTheme());

    elements.themeButton?.addEventListener("click", () => {
      const currentTheme = elements.root.dataset.theme;
      const nextTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;

      applyTheme(nextTheme);
      saveTheme(nextTheme);
    });

    // Si no existe una elección guardada, se respeta el tema del sistema.
    listenToMediaQuery(systemTheme, (event) => {
      if (!readSavedTheme()) {
        applyTheme(event.matches ? DARK_THEME : LIGHT_THEME);
      }
    });

    // Sincroniza el tema si el usuario lo cambia en otra pestaña.
    window.addEventListener("storage", (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;

      if (isValidTheme(event.newValue)) {
        applyTheme(event.newValue);
      } else {
        applyTheme(systemTheme?.matches ? DARK_THEME : LIGHT_THEME);
      }
    });
  };

  /* ==================================================
     03. NAVEGACIÓN MÓVIL
     ================================================== */

  const initializeNavigation = () => {
    const { menuButton, navigation } = elements;

    if (!menuButton || !navigation) return;

    const isMenuOpen = () =>
      menuButton.getAttribute("aria-expanded") === "true";

    const closeMenu = ({ returnFocus = false } = {}) => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
      navigation.classList.remove("is-open");

      if (returnFocus) menuButton.focus();
    };

    const openMenu = () => {
      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", "Cerrar menú");
      navigation.classList.add("is-open");
    };

    menuButton.addEventListener("click", () => {
      if (isMenuOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Cierra el menú después de elegir una sección.
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    // Permite cerrar el menú con Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMenuOpen()) {
        closeMenu({ returnFocus: true });
      }
    });

    // Cierra el menú al pulsar fuera de la navegación.
    document.addEventListener("pointerdown", (event) => {
      const clickedInsideNavigation =
        navigation.contains(event.target) ||
        menuButton.contains(event.target);

      if (isMenuOpen() && !clickedInsideNavigation) {
        closeMenu();
      }
    });

    // Evita que el menú móvil quede abierto al cambiar a escritorio.
    listenToMediaQuery(desktopLayout, (event) => {
      if (event.matches) closeMenu();
    });
  };

  /* ==================================================
     04. AÑO AUTOMÁTICO
     ================================================== */

  const initializeFooter = () => {
    if (elements.year) {
      elements.year.textContent = String(new Date().getFullYear());
    }
  };

  /* ==================================================
     05. ANIMACIONES AL APARECER
     ================================================== */

  const initializeRevealAnimations = () => {
    const revealElements = document.querySelectorAll(SELECTORS.reveal);

    if (!revealElements.length) return;

    // No se oculta contenido si el usuario prefiere movimiento reducido.
    if (reducedMotion?.matches || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach((element) => observer.observe(element));

    // Si el usuario activa movimiento reducido mientras navega,
    // se muestra todo el contenido sin esperar al observador.
    listenToMediaQuery(reducedMotion, (event) => {
      if (!event.matches) return;

      revealElements.forEach((element) => {
        element.classList.add("is-visible");
        observer.unobserve(element);
      });
    });
  };

  /* ==================================================
     06. INICIALIZACIÓN
     ================================================== */

  const initializePortfolio = () => {
    elements.root.classList.add("js");

    initializeTheme();
    initializeNavigation();
    initializeFooter();
    initializeRevealAnimations();
  };

  initializePortfolio();
})();
