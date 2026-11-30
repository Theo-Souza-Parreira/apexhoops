# 🏀 ApexHoops

<div align="center">

### Tecnologia e basquete conectados para democratizar o treinamento esportivo.

<img src="https://img.shields.io/badge/Projeto-TCC%202026-orange" alt="Projeto TCC 2026" />
<img src="https://img.shields.io/badge/Web-React%20%2B%20Vite-61DAFB" alt="Web React e Vite" />
<img src="https://img.shields.io/badge/Mobile-React%20Native%20%2B%20Expo-4630EB" alt="Mobile React Native e Expo" />
<img src="https://img.shields.io/badge/API-Node.js%20%2B%20Express-339933" alt="API Node e Express" />
<img src="https://img.shields.io/badge/Database-Firebase%20Firestore-FFCA28" alt="Firebase Firestore" />

</div>

---

## Sobre o projeto

O **ApexHoops** é uma plataforma web e mobile criada como Trabalho de Conclusão de Curso do Técnico em Desenvolvimento de Sistemas. O projeto busca democratizar o acesso a treinamentos estruturados de basquete, oferecendo recursos para que jovens praticantes possam organizar a própria rotina, desenvolver fundamentos e acompanhar sua evolução.

A solução reúne exercícios técnicos com bola e atividades físicas, informações de perfil esportivo, montagem de treinos, registro de resultados e acompanhamento do desempenho. A proposta é oferecer orientação digital complementar para atletas que nem sempre contam com acompanhamento técnico individual.

## Objetivo

Desenvolver um ecossistema digital integrado para apoiar o desenvolvimento individual no basquete, tornando conteúdos e ferramentas de treinamento mais organizados, acessíveis e adaptáveis ao perfil e à rotina de cada praticante.

## Funcionalidades

- **Cadastro e autenticação:** criação de conta e acesso com e-mail e senha.
- **Perfil esportivo:** informações do atleta, experiência, nível, posição, preferências e dados de treinamento.
- **Catálogo de exercícios:** atividades de fundamento com bola e exercícios físicos, com instruções e informações complementares.
- **Treino recomendado:** seleção de exercícios considerando o perfil, o foco, o tempo disponível e os atributos que precisam de maior desenvolvimento.
- **Treinos personalizados:** criação, consulta e exclusão de rotinas montadas pelo próprio usuário.
- **Execução e registro:** acompanhamento das atividades e registro dos resultados obtidos.
- **Estatísticas e evolução:** visualização de treinos, frequência, histórico e indicadores por atributo.

## Aplicações

### Web

Aplicação desenvolvida com **React, TypeScript e Vite**. Apresenta páginas públicas de apresentação do projeto, cadastro, login e download do aplicativo, além de uma área autenticada com perfil, treinos e estatísticas. A navegação é organizada com React Router, e a interface utiliza CSS Modules.

### Mobile

Aplicativo desenvolvido com **React Native, Expo e TypeScript**. Utiliza Expo Router para navegação entre telas públicas, autenticação e áreas principais do atleta: Início, Sobre, Status, Treinos e Perfil. A aplicação também permite criar e iniciar treinos, consultar exercícios e acompanhar indicadores.

## Arquitetura e tecnologias

O projeto é composto por duas interfaces, uma API e uma camada de dados compartilhada:

| Camada | Tecnologias | Responsabilidade |
|---|---|---|
| Web | React, TypeScript, Vite, React Router e CSS Modules | Apresentação web, autenticação e acesso aos dados do usuário |
| Mobile | React Native, Expo, Expo Router e TypeScript | Experiência mobile e interação com as funcionalidades de treinamento |
| API | Node.js, Express e TypeScript | Regras de treinamento, recomendações, consultas e estatísticas |
| Dados e autenticação | Firebase Authentication e Cloud Firestore | Contas, perfis, catálogo de exercícios, treinos e registros |
| Integração | Firebase JS SDK e Firebase Admin SDK | Acesso ao mesmo projeto Firebase pelas aplicações e pelo servidor |

A Web e o Mobile utilizam o projeto Firebase compartilhado para autenticação e dados. A aplicação Mobile também consome a API REST do projeto. O servidor utiliza o Firebase Admin SDK para acessar o Firestore e validar os tokens de autenticação enviados pelos clientes.

### Como funciona a recomendação

A API consulta o perfil do atleta, os registros recentes e o catálogo de exercícios. O serviço de atributos calcula uma nota percentual para cada fundamento a partir da relação entre resultado realizado e meta definida, limitada a 100 pontos, e consolida as avaliações disponíveis por atributo.

Com essas informações, o serviço de recomendação identifica o atributo com menor nota e seleciona exercícios considerando também nível, posição, foco do treino, locais disponíveis e tempo informado pelo usuário. Quando os filtros iniciais não encontram exercícios, a lógica amplia gradualmente as opções para evitar uma recomendação vazia.

## API REST

As rotas funcionais ficam sob o prefixo **/v1** e, com exceção do endpoint de saúde, exigem um token válido do Firebase Authentication no cabeçalho Authorization, no formato Bearer.

| Rota | Finalidade |
|---|---|
| GET /health | Verificar se a API está disponível |
| GET /v1/atributos | Consultar notas dos atributos do atleta |
| GET /v1/treinos/recomendado | Obter uma recomendação de treino |
| GET /v1/estatisticas | Consultar resumo semanal, metas e próximo treino |
| GET /v1/registros/:atributo | Consultar histórico e eficiência por atributo |
| GET /v1/exercicios | Listar exercícios, com filtro opcional por tipo |
| GET /v1/exercicios/:id | Consultar um exercício específico |
| GET /v1/meus-treinos | Listar treinos personalizados |
| POST /v1/meus-treinos | Criar um treino personalizado |
| GET /v1/meus-treinos/:id | Consultar um treino personalizado |
| DELETE /v1/meus-treinos/:id | Excluir um treino personalizado |

## Estrutura do repositório

    apexhoops/
    ├── backend/              # API Express, regras de negócio e integração Firebase Admin
    ├── database/             # Documentação da estrutura do Cloud Firestore
    ├── docs/                 # Documentação complementar do projeto
    ├── mobile/
    │   └── apexhoops/        # Aplicativo React Native + Expo
    ├── web/                  # Aplicação React + Vite
    └── README.md             # Apresentação geral do projeto

## Executar o projeto localmente

O projeto possui três aplicações executáveis de forma independente. É necessário ter Node.js, npm e acesso ao projeto Firebase utilizado pela equipe.

### 1. Backend

    cd backend
    npm install
    npm run dev

A API utiliza a variável **PORT** (padrão 3000), **ORIGEM_WEB** para as origens permitidas pelo CORS e **GOOGLE_APPLICATION_CREDENTIALS** para localizar as credenciais de serviço do Firebase Admin.

Exemplo de configuração local do backend:

    PORT=3000
    ORIGEM_WEB=http://localhost:5173
    GOOGLE_APPLICATION_CREDENTIALS=./chave-firebase.json

O arquivo de credenciais deve ser fornecido de forma segura no ambiente local ou de hospedagem e **não deve ser versionado**.

### 2. Web

    cd web
    npm install
    npm run dev

Configure as variáveis de ambiente do Firebase com o prefixo **VITE_FIREBASE_**:

    VITE_FIREBASE_API_KEY=
    VITE_FIREBASE_AUTH_DOMAIN=
    VITE_FIREBASE_PROJECT_ID=
    VITE_FIREBASE_STORAGE_BUCKET=
    VITE_FIREBASE_MESSAGING_SENDER_ID=
    VITE_FIREBASE_APP_ID=

Para gerar a versão de produção, utilize **npm run build**.

### 3. Mobile

    cd mobile/apexhoops
    npm install
    npx expo start

O diretório contém um arquivo **.env.example** com as variáveis do Firebase. Copie-o para um arquivo **.env** local e preencha os valores do projeto. Configure também **EXPO_PUBLIC_API_URL** com a URL alcançável da API, especialmente ao executar em um dispositivo físico:

    EXPO_PUBLIC_API_URL=http://IP-DA-MAQUINA:3000

Os comandos **npm run android**, **npm run ios** e **npm run web** também estão disponíveis no projeto mobile, conforme o ambiente de execução.

> Os nomes das variáveis e os comandos acima descrevem a configuração esperada pelo código versionado. Credenciais, arquivos .env preenchidos e chaves privadas não devem ser enviados ao GitHub.

## Equipe

| Integrante | Atuação no projeto |
|---|---|
| **Théo Souza Parreira** | Front-end, arquitetura e integração |
| **Miguel Vincenzzo Pierri Rubinho** | Aplicação mobile e UI/UX |
| **Nicolas Cunha Ribeiro** | Back-end e banco de dados |

## Contexto acadêmico

**Curso:** Técnico em Desenvolvimento de Sistemas — 3DS  
**Componentes:** PW III e PAM II  
**Professor:** Ralfe Della Croce Filho  
**Projeto:** Trabalho de Conclusão de Curso — versão final, 2026

---

<div align="center">

**ApexHoops**  
Tecnologia impulsionando o desenvolvimento no basquete.

</div>
