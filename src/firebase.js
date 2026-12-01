import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

// null quando a configuração falta ou é inválida: as páginas públicas seguem funcionando.
let auth = null
try {
  if (!firebaseConfig.apiKey) throw new Error('VITE_FIREBASE_API_KEY ausente no build')
  auth = getAuth(initializeApp(firebaseConfig))
} catch (e) {
  console.error('[SimuScan] Firebase indisponível:', e)
}

export { auth }
export const googleProvider = new GoogleAuthProvider()
