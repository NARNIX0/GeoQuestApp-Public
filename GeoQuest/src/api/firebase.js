import { initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAatB5GmFVIewD69x8Fe9equZGY8p0DqZI',
  authDomain: 'geoquest-mad.firebaseapp.com',
  projectId: 'geoquest-mad',
  storageBucket: 'geoquest-mad.firebasestorage.app',
  messagingSenderId: '330594099098',
  appId: '1:330594099098:web:5132ba3da948693414a423',
};

const app = initializeApp(firebaseConfig);

export const storage = getStorage(app);
