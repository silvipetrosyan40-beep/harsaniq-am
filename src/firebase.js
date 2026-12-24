import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDO0SXoM6Eps-uMvG7y0jem7SUQmqGYcB4',
  authDomain: 'harsaniq-am.firebaseapp.com',
  projectId: 'harsaniq-am',
  storageBucket: 'harsaniq-am.firebasestorage.app',
  messagingSenderId: '162208356467',
  appId: '1:162208356467:web:62c7e990a3b265b8f1f206',
  measurementId: 'G-XXCF4QP0RQ',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);