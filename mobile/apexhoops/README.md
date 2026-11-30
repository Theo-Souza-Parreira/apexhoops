# ApexHoops Mobile

Aplicativo mobile do ApexHoops, desenvolvido com **React Native, Expo e TypeScript**. A navegação utiliza Expo Router e a aplicação se integra ao projeto Firebase compartilhado e à API REST do ApexHoops.

## Funcionalidades

- autenticação e gerenciamento da sessão do atleta;
- cadastro e consulta do perfil esportivo;
- página inicial com resumo de atividades e próximo treino recomendado;
- catálogo e categorias de exercícios;
- criação, consulta, início e exclusão de treinos personalizados;
- execução de exercícios e registro de resultados;
- acompanhamento de status, histórico e indicadores por atributo;
- páginas de apresentação do projeto e informações da equipe.

## Navegação

As telas principais estão organizadas em **src/app/**:

| Tela ou fluxo | Arquivo / caminho |
|---|---|
| Entrada e redirecionamento | index.tsx |
| Login | login.tsx |
| Cadastro | novoUsuario.tsx |
| Início | (tabs)/home.tsx |
| Sobre | (tabs)/sobre.tsx |
| Status e evolução | (tabs)/status.tsx |
| Treinos | (tabs)/treinos.tsx |
| Perfil | (tabs)/perfil.tsx |
| Categorias de exercícios | treino-categoria/[tipo].tsx |
| Criar treino | treino-criar.tsx |
| Executar treino | treino-iniciar.tsx |

## Estrutura do código

    src/
    ├── app/          # Telas e rotas do Expo Router
    ├── components/   # Componentes reutilizáveis e gráficos
    ├── constants/    # Cores, fontes, medições e perguntas
    ├── context/      # Estado compartilhado de autenticação
    ├── hooks/        # Hooks de acesso aos contextos
    ├── services/     # Integração Firebase, API e upload de imagem
    └── types/        # Tipos TypeScript de usuário e treino

O contexto de autenticação acompanha o estado do Firebase Authentication e utiliza AsyncStorage para manter dados locais da sessão. O serviço **src/services/Api.ts** centraliza as chamadas HTTP à API e envia o ID token do usuário no cabeçalho Authorization.

## Requisitos

- Node.js e npm instalados;
- dependências instaladas a partir do package.json;
- configuração do Firebase utilizada pelo projeto;
- API do ApexHoops em execução e acessível pelo dispositivo para as funcionalidades que dependem do servidor;
- Expo Go ou ambiente nativo configurado, conforme o modo de execução escolhido.

## Configuração do ambiente

Instale as dependências:

    npm install

Copie **.env.example** para **.env** e preencha os valores do projeto Firebase:

    EXPO_PUBLIC_FIREBASE_API_KEY=
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
    EXPO_PUBLIC_FIREBASE_PROJECT_ID=
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
    EXPO_PUBLIC_FIREBASE_APP_ID=

A aplicação também lê **EXPO_PUBLIC_API_URL** para definir o endereço da API. Adicione essa variável ao arquivo local **.env**:

    EXPO_PUBLIC_API_URL=http://IP-DA-MAQUINA:3000

Use um endereço que possa ser alcançado pelo dispositivo ou emulador. Em um celular físico, localhost aponta para o próprio aparelho, e não para o computador que executa a API.

Não versione o arquivo **.env** preenchido nem credenciais privadas.

## Executar

Iniciar o Expo:

    npm start

Também estão disponíveis:

    npm run android
    npm run ios
    npm run web

Para abrir o projeto em um dispositivo, utilize o QR Code apresentado pelo Expo ou o ambiente de emulação configurado.

## Integração com o backend

As chamadas de negócio são centralizadas em **src/services/Api.ts**. A URL-base vem de **EXPO_PUBLIC_API_URL**. Cada requisição protegida obtém o ID token atual do Firebase Authentication e o envia como Bearer token.

As rotas disponíveis e suas responsabilidades estão documentadas em [../../backend/README.md](../../backend/README.md).
