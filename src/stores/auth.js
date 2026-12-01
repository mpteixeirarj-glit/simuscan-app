import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { auth } from '@/firebase'

export const useAuthStore = defineStore('auth', () => {
  const MSG_INDISPONIVEL = 'Serviço de login indisponível no momento. Tente novamente mais tarde.'
  const disponivel = !!auth
  const user = ref(null)
  const loading = ref(true)
  const error = ref(disponivel ? '' : MSG_INDISPONIVEL)

  let liberar
  const pronto = new Promise(resolve => { liberar = resolve })
  function terminarCarregamento() {
    loading.value = false
    liberar()
  }

  if (disponivel) {
    const limite = setTimeout(terminarCarregamento, 8000)
    onAuthStateChanged(
      auth,
      (firebaseUser) => {
        user.value = firebaseUser
        clearTimeout(limite)
        terminarCarregamento()
      },
      () => { clearTimeout(limite); terminarCarregamento() }
    )
  } else {
    terminarCarregamento()
  }

  function exigirServico() {
    if (disponivel) return
    error.value = MSG_INDISPONIVEL
    throw new Error(MSG_INDISPONIVEL)
  }

  async function login(email, password) {
    error.value = ''
    exigirServico()
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      const code = e?.code || ''
      if (code === 'auth/too-many-requests') {
        error.value = 'Muitas tentativas. Aguarde alguns minutos ou redefina sua senha.'
      } else if (code === 'auth/user-disabled') {
        error.value = 'Conta desativada. Entre em contato com o suporte.'
      } else if (code === 'auth/network-request-failed') {
        error.value = 'Erro de conexão. Verifique sua internet e tente novamente.'
      } else {
        error.value = 'E-mail ou senha incorretos.'
      }
      throw e
    }
  }

  async function loginWithGoogle() {
    error.value = ''
    exigirServico()
    const provider = new GoogleAuthProvider()
    try {
      await signInWithPopup(auth, provider)
    } catch (e) {
      const code = e?.code || ''
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // usuário fechou — sem mensagem de erro
      } else {
        error.value = 'Não foi possível entrar com Google. Tente novamente.'
      }
      throw e
    }
  }

  async function logout() {
    if (auth) await signOut(auth)
    user.value = null
  }

  return { user, loading, error, disponivel, pronto, login, loginWithGoogle, logout }
})
