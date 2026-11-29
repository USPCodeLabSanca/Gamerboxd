import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const stack = [];
let oldOverflow = "";
const selector = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]';

function tabbables(panel) {
  return Array.from(panel.querySelectorAll(selector)).filter(el => {
    if (el.matches(":disabled") || el.tabIndex < 0 || el.closest("[hidden], [inert], [aria-hidden='true']")) return false;
    if (getComputedStyle(el).display === "none" || getComputedStyle(el).visibility === "hidden") return false;
    if (el.type === "radio" && !el.checked && Array.from(panel.querySelectorAll('input[type="radio"]:checked')).some(r => r.name === el.name)) return false;
    return true;
  });
}

export default function Modal({ label, labelledBy, children, onClose, closeDisabled = false, closeOnBackdrop = false, className = "" }) {
  const panelRef = useRef(null);
  const actions = useRef({ onClose, closeDisabled });
  useEffect(() => { actions.current = { onClose, closeDisabled }; }, [onClose, closeDisabled]);
  useEffect(() => {
    const panel = panelRef.current;
    const previous = document.activeElement;
    if (!stack.length) {
      oldOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    stack.push(panel);
    const top = () => stack.at(-1) === panel;
    const focusFirst = () => (tabbables(panel)[0] ?? panel).focus();
    (panel.querySelector("[data-modal-autofocus]:not(:disabled)") ?? tabbables(panel)[0] ?? panel).focus();
    function onKeyDown(event) {
      if (!top()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!actions.current.closeDisabled) actions.current.onClose?.();
        return;
      }
      if (event.key !== "Tab") return;
      const items = tabbables(panel);
      const first = items[0], last = items.at(-1);
      const outside = !items.includes(document.activeElement);
      if (!first) { event.preventDefault(); panel.focus(); }
      else if (event.shiftKey && (outside || document.activeElement === first)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (outside || document.activeElement === last)) { event.preventDefault(); first.focus(); }
    }
    function onFocusIn(event) {
      if (top() && !panel.contains(event.target)) focusFirst();
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      const index = stack.indexOf(panel);
      const wasTop = top();
      if (index >= 0) stack.splice(index, 1);
      if (!stack.length) document.body.style.overflow = oldOverflow;
      if (wasTop && previous?.isConnected && !panel.contains(previous)) previous.focus();
      else if (wasTop && stack.length) (tabbables(stack.at(-1))[0] ?? stack.at(-1)).focus();
    };
  }, []);
  return createPortal(
    <div className="modal-overlay" onClick={event => {
      if (closeOnBackdrop && !closeDisabled && event.target === event.currentTarget && stack.at(-1) === panelRef.current) onClose?.();
    }}>
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} className={`modal-panel ${className}`}>{children}</div>
    </div>, document.body
  );
}
