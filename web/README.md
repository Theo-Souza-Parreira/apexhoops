# ApexHoops Web

Aplicação Web do ApexHoops, construída com **React, TypeScript e Vite**. O projeto oferece páginas públicas de apresentação e acesso à plataforma, além de uma área autenticada para gerenciamento do perfil esportivo, treinos e acompanhamento de desempenho.

## Funcionalidades e páginas

| Rota | Página | Acesso |
|---|---|---|
| / | Página inicial | Público |
| /login | Login | Público |
| /cadastrar | Cadastro | Público |
| /baixar | Download do aplicativo | Público |
| /sobre | Apresentação do projeto | Público |
| /home2 | Área inicial autenticada | Autenticado |
| /status | Estatísticas e evolução | Autenticado |
| /treinos | Treinos | Autenticado |
| /perfil | Perfil do atleta | Autenticado |

As rotas autenticadas são protegidas pelo componente **RotaProtegida**. O estado de autenticação e o perfil do usuário são compartilhados pelo **AuthContext**.

## Tecnologias

- React e TypeScript;
- Vite para desenvolvimento e build;
- React Router para navegação;
- Firebase Authentication e Cloud Firestore;
- CSS Modules para estilos por componente;
- React Icons para ícones;
- Zod e React Hook Form para validação e formulários.

## Organização

    src/
    ├── components/   # Layouts, navegação, componentes e proteção de rotas
    ├── contexts/     # Contextos de autenticação e layout
    ├── firebase/     # Inicialização do Firebase
    ├── pages/
    │   ├── public/         # Home, Login, Cadastro, Baixar e Sobre
    │   └── authenticated/  # Home, Perfil, Treinos e Estatísticas
    ├── routes/       # Configuração do React Router
    ├── services/     # Autenticação, perfil, registros e upload de imagem
    └── types/        # Tipos TypeScript

## Configuração do Firebase

Crie um arquivo **.env.local** na pasta **web/** com as variáveis utilizadas por **src/firebase/Firebase.ts**:

    VITE_FIREBASE_API_KEY=
    VITE_FIREBASE_AUTH_DOMAIN=
    VITE_FIREBASE_PROJECT_ID=
    VITE_FIREBASE_STORAGE_BUCKET=
    VITE_FIREBASE_MESSAGING_SENDER_ID=
    VITE_FIREBASE_APP_ID=

Preencha os valores com a configuração do projeto Firebase compartilhado. Não envie arquivos de ambiente preenchidos ao repositório.

## Instalação e execução

Instale as dependências:

    npm install

Inicie o servidor de desenvolvimento:

    npm run dev

Gere a versão de produção:

    npm run build

Visualize localmente a versão compilada:

    npm run preview

Verifique o código com ESLint:

    npm run lint

O Vite informa no terminal o endereço local utilizado para abrir a aplicação no navegador.
