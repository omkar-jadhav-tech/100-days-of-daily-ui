/* History: persisted calculation list, newest first. */
(function () {
  "use strict";
  var KEY = "calcx-history", MAX = 60;
  function load() {
    try {
      var parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (it) { return it && typeof it.expr === "string" && typeof it.result === "string"; });
    } catch (e) { return []; }
  }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch (e) {} }
  var items = load();

  function render(onReuse) {
    var ul = document.getElementById("historyList");
    var empty = document.getElementById("historyEmpty");
    if (!ul) return;
    ul.innerHTML = "";
    if (empty) empty.style.display = items.length ? "none" : "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.className = "history-item";
      b.setAttribute("aria-label", "Reuse result " + it.result + " from expression " + it.expr);
      var e = document.createElement("span"); e.className = "h-expr"; e.textContent = it.expr;
      var r = document.createElement("span"); r.className = "h-res"; r.textContent = it.result;
      b.appendChild(e); b.appendChild(r);
      b.addEventListener("click", function () { if (onReuse) onReuse(it); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  window.CalcXHistory = {
    add: function (expr, result) {
      items.unshift({ expr: expr, result: result, at: Date.now() });
      items = items.slice(0, MAX); save(items);
    },
    clear: function () { items = []; save(items); },
    list: function () { return items.slice(); },
    render: render
  };
})();
