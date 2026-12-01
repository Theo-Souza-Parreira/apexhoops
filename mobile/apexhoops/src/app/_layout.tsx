import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { Stack, useRouter, useSegments } from 'expo-router'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { AutenticacaoProvider } from '@/context/AutenticacaoContexto'
import { useAutenticacao } from '@/hooks/useAutenticacao' // Hook consumido internamente
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'

// Impede que a Splash Screen Nativa feche automaticamente
SplashScreen.preventAutoHideAsync()

/*
  Componente interno:
    Aguarda a inicialização da sessão e o carregamento das fontes.
    Implementa proteção de rotas.
*/
 
function Validacoes() {

  const { usuarioContexto, carregando } = useAutenticacao()
  const segments = useSegments()
  const router = useRouter()

  const [fontesCarregadas] = useFonts({
    RobotoMonoBold: require("../../assets/fonts/RobotoMono-Bold.ttf"),
    RobotoMonoRegular: require("../../assets/fonts/RobotoMono-Regular.ttf"),

    SpaceGroteskBold: require("../../assets/fonts/SpaceGrotesk-Bold.ttf"),
    SpaceGroteskRegular: require("../../assets/fonts/SpaceGrotesk-Regular.ttf"),
    SpaceGroteskLight: require("../../assets/fonts/SpaceGrotesk-Light.ttf"),

    ZenDotsRegular: require("../../assets/fonts/ZenDots-Regular.ttf"),

    InterBold: require("../../assets/fonts/Inter-Bold.ttf"),
    InterRegular: require("../../assets/fonts/Inter-Regular.ttf"),
  });

  // Controla o fechamento da Splash Screen Nativa
  useEffect(() => {
    if (fontesCarregadas && !carregando) {
      SplashScreen.hideAsync()
    }
  }, [fontesCarregadas, carregando])


  // Lógica de proteção de rotas (executada após o carregamento do Firebase e da Sessão)
  useEffect(() => {
    if (!fontesCarregadas || carregando) return

const rotasAutenticadasForaDasTabs = ['treino-iniciar', 'treino-criar', 'treino-categoria'];

const grupoProtegido = segments[0] === '(tabs)'
const rotaCadastro = segments[0] === 'novoUsuario'
const areaAutenticada = grupoProtegido || rotasAutenticadasForaDasTabs.includes(segments[0]);

if (!usuarioContexto && areaAutenticada) {
  router.replace('/'); // Redireciona para login (usuário não logado)
} else if (usuarioContexto && !areaAutenticada && !rotaCadastro) {
  router.replace(usuarioContexto.origem === 'web' ? '/novoUsuario' : '/(tabs)/home');
}
  }, [usuarioContexto, fontesCarregadas, carregando, segments]);

  // Aguarda o carregamento das fontes e a inicialização da sessão do contexto.
  if (!fontesCarregadas || carregando) {
    return null;
  }

  // Tudo pronto e validado
  return (
    <SafeAreaProvider>
    <StatusBar style="light" />

    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="novoUsuario" />
      <Stack.Screen name="treino-iniciar" />
      <Stack.Screen name="treino-criar" />
      <Stack.Screen name="(tabs)" />
    </Stack>

  </SafeAreaProvider>
  )
}


export default function RootLayout() {
  return (
    <AutenticacaoProvider>
      <Validacoes />
    </AutenticacaoProvider>
  )
}
