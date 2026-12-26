/**
 * Esdeveniments lleugers per a Plausible (sense cookies).
 * Si l'script de Plausible no està actiu, les crides no fan res.
 */
(function () {
  "use strict";

  function track(name, props) {
    if (typeof window.plausible !== "function") return;
    window.plausible(name, props ? { props: props } : undefined);
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest("a[data-track]") : null;
    if (!link) return;

    var name = link.getAttribute("data-track");
    var location = link.getAttribute("data-track-location");
    if (name) track(name, location ? { location: location } : null);
  });

  var contact = document.getElementById("contacte");
  if (contact && "IntersectionObserver" in window) {
    var seen = false;
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || seen) return;
      seen = true;
      track("Contacte vista");
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(contact);
  }
})();
