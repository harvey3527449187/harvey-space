/* Harvey Space · Shared Embedded Mode & Theme Sync */
(function () {
  var root = document.documentElement;
  var isEmbedded = false;
  try {
    isEmbedded = window.self !== window.top;
  } catch (e) {
    isEmbedded = true;
  }
  if (isEmbedded) {
    root.dataset.embedded = "true";
  }

  var isReader = Boolean(document.querySelector('link[href*="reader.css"]'));

  function applyTheme(theme) {
    if (theme === "dark") {
      root.dataset.theme = "dark";
    } else if (theme === "light") {
      if (isReader) root.dataset.theme = "paper";
      else delete root.dataset.theme;
    }
  }

  try {
    var saved = localStorage.getItem("harvey.space.theme");
    if (saved === "dark") {
      applyTheme("dark");
    } else if (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    }
  } catch (e) {}

  window.addEventListener("message", function (event) {
    if (event.data && event.data.type === "harvey:theme-change") {
      applyTheme(event.data.theme);
    }
  });

  window.addEventListener("storage", function (event) {
    if (event.key === "harvey.space.theme" && event.newValue) {
      applyTheme(event.newValue);
    }
  });
})();
