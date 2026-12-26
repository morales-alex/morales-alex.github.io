/**
 * Copia l'adreça de correu al porta-retalls amb un feedback discret.
 */
(function () {
  "use strict";

  var button = document.querySelector("[data-copy-email]");
  if (!button) return;

  var email = button.getAttribute("data-copy-email");
  var copiedLabel = button.getAttribute("data-copy-success") || "Copiat";
  var errorLabel = button.getAttribute("data-copy-error") || "Error";
  var defaultLabel = button.textContent;
  var timer = 0;

  function showState(label, copied) {
    window.clearTimeout(timer);
    button.textContent = label;
    button.classList.toggle("is-copied", copied);
    timer = window.setTimeout(function () {
      button.textContent = defaultLabel;
      button.classList.remove("is-copied");
    }, 1800);
  }

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-9999px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(field);
    return copied;
  }

  function copyEmail() {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(
        function () {
          showState(copiedLabel, true);
        },
        function () {
          if (fallbackCopy(email)) showState(copiedLabel, true);
          else showState(errorLabel, false);
        }
      );
      return;
    }

    if (fallbackCopy(email)) showState(copiedLabel, true);
    else showState(errorLabel, false);
  }

  button.addEventListener("click", copyEmail);
})();
