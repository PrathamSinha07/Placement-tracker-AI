import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";



const firebaseConfig = {

  apiKey: "AIzaSyBnt3GPLRI_6w05c3m5MiKRi_mQwtPPKcA",

  authDomain: "placement-tracker-ai-e82e7.firebaseapp.com",

  projectId: "placement-tracker-ai-e82e7",

  storageBucket: "placement-tracker-ai-e82e7.firebasestorage.app",

  messagingSenderId: "876717921114",

  appId: "1:876717921114:web:70a6b896c021d2e3485963",

};



const app = initializeApp(firebaseConfig);



export const auth = getAuth(app);