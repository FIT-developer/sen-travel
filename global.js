// Shared site behavior. Pages without these components can load this safely.
(() => {
  document.querySelectorAll(".mobile-menu-toggle[aria-controls]").forEach((toggle) => {
    const menu = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!menu) return;

    const setExpanded = (expanded) => {
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.setAttribute("aria-label", expanded ? "關閉導覽選單" : "開啟導覽選單");
      menu.hidden = !expanded;
      toggle.querySelector("use")?.setAttribute("href", expanded ? "#icon-close" : "#icon-menu");
    };

    toggle.addEventListener("click", () => {
      setExpanded(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setExpanded(false));
    });
  });

  const buttons = Array.from(document.querySelectorAll(".favorite-button[data-stay-id]"));
  if (!buttons.length) return;

  const favoriteKey = "sen-travel-favorites";
  const readFavorites = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
      return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
    } catch {
      return null;
    }
  };
  let favorites = readFavorites() || [];

  const syncButtons = () => {
    buttons.forEach((button) => {
      const saved = favorites.includes(button.dataset.stayId);
      const name = button.dataset.stayName || "旅宿";
      button.setAttribute("aria-pressed", String(saved));
      button.setAttribute("aria-label", `${saved ? "取消收藏" : "收藏"}${name}`);
    });
  };

  syncButtons();
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      favorites = readFavorites() || favorites;
      const id = button.dataset.stayId;
      favorites = favorites.includes(id)
        ? favorites.filter((item) => item !== id)
        : [...favorites, id];
      try {
        localStorage.setItem(favoriteKey, JSON.stringify(favorites));
      } catch {
        // Keep this page's controls usable when persistent storage is unavailable.
      }
      syncButtons();
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === favoriteKey || event.key === null) {
      favorites = readFavorites() || favorites;
      syncButtons();
    }
  });
})();
