/* Opens the topic named in #topic=...&practice=1 so a parent-dashboard link lands in practice. */
(function () {
  "use strict";
  function openFromHash() {
    var q = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
    var id = q.get("topic");
    if (!id || typeof window.openModal !== "function") return;
    window.openModal(id);
    if (q.get("practice") === "1") {
      var b = document.querySelector("#btn-practice");
      if (b && !b.disabled) b.click();
    }
  }
  window.addEventListener("load", function () { setTimeout(openFromHash, 0); });
  window.addEventListener("hashchange", openFromHash);
})();
