import { initializeApp } from "firebase/app";

import {
  initializeAuth,
  getReactNativePersistence
} from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD3yBdmJWFpWDX_mXtFs1lVFjqk-CR6USA",
  authDomain: "fashion-f7848.firebaseapp.com",
  projectId: "fashion-f7848",
  storageBucket: "fashion-f7848.appspot.com",
  messagingSenderId: "223613182251",
  appId: "1:223613182251:web:d02d7d931ccf37d1daa56e"
};

// khởi tạo app
const app = initializeApp(firebaseConfig);

// FIX Auth persistence cho React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Firestore
export const db = getFirestore(app);