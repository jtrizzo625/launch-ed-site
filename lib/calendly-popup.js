const WIDGET_CSS = "https://assets.calendly.com/assets/external/widget.css";
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
const LOAD_TIMEOUT_MS = 8000;

let stylesheetPromise = null;
let scriptPromise = null;

function withTimeout(promise, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), LOAD_TIMEOUT_MS);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function loadStylesheet() {
  if (!stylesheetPromise) {
    stylesheetPromise = new Promise((resolve, reject) => {
      if (document.querySelector(`link[href="${WIDGET_CSS}"]`)) {
        resolve();
        return;
      }
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = WIDGET_CSS;
      link.onload = resolve;
      link.onerror = () => {
        stylesheetPromise = null;
        link.remove();
        reject(new Error("Calendly stylesheet failed to load"));
      };
      document.head.appendChild(link);
    });
  }
  return stylesheetPromise;
}

function loadScript() {
  if (window.Calendly?.initPopupWidget) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${WIDGET_JS}"]`);
      if (existing && window.Calendly?.initPopupWidget) {
        resolve();
        return;
      }
      const script = existing || document.createElement("script");
      script.addEventListener("load", () => resolve());
      script.addEventListener("error", () => {
        scriptPromise = null;
        reject(new Error("Calendly script failed to load"));
      });
      if (!existing) {
        script.src = WIDGET_JS;
        script.async = true;
        document.head.appendChild(script);
      }
    });
  }
  return scriptPromise;
}

/** Opens Calendly's responsive booking popup (needs widget.css, which the inline embed doesn't load). */
export function openCalendlyPopup(url) {
  if (!url) return Promise.reject(new Error("Missing Calendly URL"));
  return withTimeout(Promise.all([loadStylesheet(), loadScript()]), "Calendly popup").then(() => {
    if (!window.Calendly?.initPopupWidget) throw new Error("Calendly is unavailable");
    window.Calendly.initPopupWidget({ url });
  });
}
