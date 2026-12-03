export const THEME_STORAGE_KEY = "enrouteq-theme";

/**
 * Inlined in <head> (app/layout.tsx) so it runs before first paint: picks the saved theme,
 * else the system setting, and sets <html data-theme="…"> — no flash of the wrong theme.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t}catch(e){document.documentElement.setAttribute('data-theme','light')}})();`;
