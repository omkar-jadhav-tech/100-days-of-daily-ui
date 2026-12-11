/* Theme: persisted to localStorage, system preference on first visit. */
(function () {
  "use strict";
  var KEY = "calcx-theme";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(theme, save) {
    document.documentElement.setAttribute("data-theme", theme);
    var btn = document.getElementById("themeToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      var label = document.getElementById("themeLabel");
      if (label) label.textContent = theme === "dark" ? "Light" : "Dark";
    }
    if (save) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
  }
  function init() {
    var initial = stored() || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    apply(initial, false);
    var btn = document.getElementById("themeToggle");
    if (btn) btn.addEventListener("click", function () {
      apply(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  }
  window.CalcXTheme = { init: init, apply: apply };
})();
