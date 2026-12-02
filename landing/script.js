(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const mobileToggle = $(".mobile-menu-toggle");
  const mobileMenu = $("#mobile-menu");
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!expanded));
      mobileToggle.setAttribute("aria-label", expanded ? "開啟導覽選單" : "關閉導覽選單");
      mobileMenu.hidden = expanded;
      const use = $("use", mobileToggle);
      if (use) use.setAttribute("href", expanded ? "#icon-menu" : "#icon-close");
    });
    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => {
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileToggle.setAttribute("aria-label", "開啟導覽選單");
        mobileMenu.hidden = true;
        const use = $("use", mobileToggle);
        if (use) use.setAttribute("href", "#icon-menu");
      });
    });
  }

  const destination = $("#destination");
  const searchForm = $("#stay-search");
  const categoryButtons = $$(".category-button");
  const stayCards = $$(".stay-card");
  const emptyState = $("#empty-state");
  const status = $("#search-status");
  let selectedCategory = "";
  let selectedDestination = "";

  const filterStays = ({ announce = true } = {}) => {
    let shown = 0;
    stayCards.forEach((card) => {
      const categoryMatch = !selectedCategory || card.dataset.category.split(" ").includes(selectedCategory);
      const destinationMatch = !selectedDestination || card.dataset.destination === selectedDestination;
      const visible = categoryMatch && destinationMatch;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    if (emptyState) emptyState.hidden = shown > 0;
    if (announce && status) {
      const destinationText = selectedDestination ? `、目的地為${selectedDestination}` : "";
      const categoryText = selectedCategory ? "、已套用主題篩選" : "";
      status.textContent = shown ? `目前顯示 ${shown} 間精選旅宿${destinationText}${categoryText}。` : "目前沒有符合條件的旅宿。";
    }
  };

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.category || "";
      selectedCategory = selectedCategory === category ? "" : category;
      categoryButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button && selectedCategory === category)));
      filterStays();
    });
  });

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      selectedDestination = destination?.value || "";
      filterStays();
      $("#stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  $("#reset-filters")?.addEventListener("click", () => {
    selectedCategory = "";
    selectedDestination = "";
    if (destination) destination.value = "";
    categoryButtons.forEach((item) => item.setAttribute("aria-pressed", "false"));
    filterStays();
  });

  const dateInput = $("#travel-date");
  const dateField = $("#date-field");
  const syncDateField = () => dateField?.classList.toggle("has-value", Boolean(dateInput?.value));
  dateInput?.addEventListener("change", syncDateField);
  syncDateField();

  const favoriteKey = "sen-travel-favorites";
  let favorites = [];
  try {
    favorites = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
    if (!Array.isArray(favorites)) favorites = [];
  } catch {
    favorites = [];
  }
  const syncFavorite = (button) => {
    const id = button.dataset.stayId;
    const saved = favorites.includes(id);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", `${saved ? "取消收藏" : "收藏"}${button.closest(".stay-card")?.querySelector("h3")?.textContent || "旅宿"}`);
  };
  $$(".favorite-button").forEach((button) => {
    if (favorites.includes(button.dataset.stayId)) button.setAttribute("aria-pressed", "true");
    syncFavorite(button);
    button.addEventListener("click", () => {
      const id = button.dataset.stayId;
      favorites = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
      try { localStorage.setItem(favoriteKey, JSON.stringify(favorites)); } catch { /* storage may be unavailable */ }
      syncFavorite(button);
    });
  });

  const aiDialog = $("#ai-dialog");
  const aiOpen = $("#open-ai-dialog");
  const aiClose = $("#close-ai-dialog");
  const recommendationForm = $("#recommendation-form");
  const dialogResult = $("#dialog-result");
  let opener = null;
  aiOpen?.addEventListener("click", () => {
    opener = aiOpen;
    dialogResult.hidden = true;
    if (typeof aiDialog?.showModal === "function") aiDialog.showModal();
    else aiDialog?.setAttribute("open", "");
    $("#trip-style")?.focus();
  });
  const closeDialog = () => {
    if (typeof aiDialog?.close === "function") aiDialog.close();
    else aiDialog?.removeAttribute("open");
    opener?.focus();
  };
  aiClose?.addEventListener("click", closeDialog);
  aiDialog?.addEventListener("click", (event) => {
    if (event.target === aiDialog) closeDialog();
  });
  recommendationForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const style = $("#trip-style")?.selectedOptions?.[0]?.textContent || "山林自然";
    const region = $("#trip-region")?.selectedOptions?.[0]?.textContent || "台灣山海皆可";
    dialogResult.textContent = `推薦方向：${style}・${region}。先從精選好旅宿開始探索吧！`;
    dialogResult.hidden = false;
    dialogResult.focus?.();
  });
  aiDialog?.addEventListener("cancel", () => opener?.focus());
})();
