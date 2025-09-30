// ==UserScript==
// @name         Easycancha Auto Click Club de Golf La Dehesa
// @namespace    https://www.easycancha.com/
// @version      1.0.0
// @description  Al abrir la página de reservas, hace clic automáticamente en "Club de Golf La Dehesa" para acelerar la búsqueda.
// @author       Tu nombre
// @match        https://www.easycancha.com/book/search
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const TARGET_TEXT = "Club de Golf La Dehesa";
  const RECHECK_INTERVAL_MS = 300;
  const MAX_WAIT_MS = 10000;

  const normalizeText = (value) => value.replace(/\s+/g, " ").trim();

  const elementMatchesTarget = (element) => {
    if (!element || typeof element.textContent !== "string") {
      return false;
    }
    return normalizeText(element.textContent).includes(TARGET_TEXT);
  };

  const findTargetElement = () => {
    const candidates = document.querySelectorAll("a, button, div, span, li");
    return Array.from(candidates).find(elementMatchesTarget) ?? null;
  };

  const tryClickTarget = () => {
    const target = findTargetElement();
    if (!target) {
      return false;
    }
    target.click();
    return true;
  };

  const runWithRetry = () => {
    if (tryClickTarget()) {
      return;
    }

    const start = Date.now();
    const intervalId = window.setInterval(() => {
      if (tryClickTarget() || Date.now() - start >= MAX_WAIT_MS) {
        window.clearInterval(intervalId);
      }
    }, RECHECK_INTERVAL_MS);

    const observer = new MutationObserver(() => {
      if (tryClickTarget()) {
        observer.disconnect();
        window.clearInterval(intervalId);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("beforeunload", () => {
      observer.disconnect();
      window.clearInterval(intervalId);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runWithRetry, { once: true });
  } else {
    runWithRetry();
  }
})();
