import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { App } from "@capacitor/app";

export const isNativeApp = () => Capacitor.isNativePlatform();
export const getPlatform = () => Capacitor.getPlatform(); // 'ios', 'android', 'web'

let backHandler: (() => boolean) | null = null;

export const setBackButtonHandler = (handler: (() => boolean) | null) => {
  backHandler = handler;
};

export const initializeNativeApp = () => {
  if (!isNativeApp()) return;

  // Initialize status bar
  try {
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    if (Capacitor.getPlatform() === "android") {
      StatusBar.setBackgroundColor({ color: "#2d6a4f" }).catch(() => {});
    }
  } catch (err) {
    console.debug("Status bar init:", err);
  }

  // Hide splash screen after app renders
  try {
    SplashScreen.hide().catch(() => {});
  } catch (err) {
    console.debug("Splash screen init:", err);
  }

  // Handle hardware back button on Android
  if (Capacitor.getPlatform() === "android") {
    App.removeAllListeners().catch(() => {});
    App.addListener("backButton", ({ canGoBack }) => {
      if (backHandler && backHandler()) {
        return;
      }
      if (canGoBack) {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
  }
};
