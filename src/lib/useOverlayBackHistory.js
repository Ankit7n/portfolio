import { useEffect, useRef } from "react";

/**
 * Syncs an overlay/drawer's open state with one browser history entry so
 * desktop Back and Android/iOS edge-swipe gestures close the overlay instead
 * of leaving the portfolio site. StrictMode-safe.
 */
export function useOverlayBackHistory(isOpen, onClose, keyPrefix = "overlay") {
  const onCloseRef = useRef(onClose);
  const latestIsOpenRef = useRef(isOpen);
  const tokenRef = useRef(null);
  const closedByPopRef = useRef(false);

  onCloseRef.current = onClose;
  latestIsOpenRef.current = isOpen;

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      return undefined;
    }

    // Reuse token if React StrictMode remounts while still open
    if (!tokenRef.current) {
      tokenRef.current = `${keyPrefix}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
    }
    const activeToken = tokenRef.current;

    if (window.history.state?.__overlayToken !== activeToken) {
      window.history.pushState(
        { ...(window.history.state || {}), __overlayToken: activeToken },
        ""
      );
    }

    function handlePopState() {
      if (
        tokenRef.current === activeToken &&
        window.history.state?.__overlayToken !== activeToken
      ) {
        closedByPopRef.current = true;
        tokenRef.current = null;
        onCloseRef.current?.();
      }
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);

      // Defer one macrotask so StrictMode remounts leave latestIsOpenRef true
      window.setTimeout(() => {
        if (latestIsOpenRef.current) return;

        const wasPopped = closedByPopRef.current;
        closedByPopRef.current = false;

        if (
          !wasPopped &&
          tokenRef.current === activeToken &&
          window.history.state?.__overlayToken === activeToken
        ) {
          tokenRef.current = null;
          window.history.back();
        } else if (tokenRef.current === activeToken) {
          tokenRef.current = null;
        }
      }, 0);
    };
  }, [isOpen, keyPrefix]);
}
