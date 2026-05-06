import { initializeApp, getApp, getApps } from "firebase/app";
// @ts-ignore - Firebase types require 'react-native' condition, which the IDE might not pick up immediately
import { initializeAuth, getReactNativePersistence, getAuth, Auth } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Your web app's Firebase configuration

export const firebaseConfig = {
  apiKey: "AIzaSyBy8O1-VyjJel72xB6Qza4lVU3bP3J4Tw0",
  authDomain: "e-mate-fa9e3.firebaseapp.com",
  projectId: "e-mate-fa9e3",
  storageBucket: "e-mate-fa9e3.firebasestorage.app",
  messagingSenderId: "796959973",
  appId: "1:796959973:web:5487a352e456727c92200c",
  measurementId: "G-4B3YZRG3E0"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth conditionally based on platform
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
}

export { auth };
