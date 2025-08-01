
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "apiKey": "AIzaSyCbJKJ9qu6P1u8Fo1YRB9huAwk_hhVpLrM",
  "authDomain": "boadillaboxdelivery.firebaseapp.com",
  "projectId": "boadillaboxdelivery",
  "storageBucket": "boadillaboxdelivery.appspot.com",
  "messagingSenderId": "651381373587",
  "appId": "1:651381373587:web:c4eea2195f4e664f6b0b5d",
  "measurementId": "G-L0B25Z22V7"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
