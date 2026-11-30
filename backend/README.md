# Backend — ApexHoops

API REST do ApexHoops, desenvolvida com **Node.js, Express e TypeScript**. O servidor concentra regras de negócio relacionadas ao catálogo de exercícios, cálculo de atributos, recomendação de treinos, treinos personalizados e estatísticas.

A persistência é realizada no **Cloud Firestore** por meio do Firebase Admin SDK. As requisições protegidas são autenticadas com tokens emitidos pelo Firebase Authentication.

## Tecnologias

- Node.js e Express 5;
- TypeScript;
- Firebase Admin SDK;
- Cloud Firestore;
- Firebase Authentication para validação de ID tokens;
- CORS e dotenv.

## Organização do código

    src/
    ├── app.ts                 # Configuração do Express, CORS e registro das rotas
    ├── server.ts              # Inicialização do servidor HTTP
    ├── catalogo.ts            # Catálogo-base de exercícios
    ├── config.ts              # Parâmetros do cálculo de atributos
    ├── firebase.ts            # Inicialização do Firebase Admin e Firestore
    ├── middleware/
    │   └── autenticar.ts      # Validação do token Bearer
    ├── rotas/                 # Endpoints REST
    ├── scripts/
    │   └── seed.ts            # Script para popular o catálogo no Firestore
    ├── servicos/              # Regras de cálculo e recomendação
    └── tipos/                 # Tipos e estruturas TypeScript

## Autenticação das requisições

As rotas funcionais utilizam o middleware de autenticação. O cliente envia o ID token do Firebase Authentication no cabeçalho:

    Authorization: Bearer SEU_FIREBASE_ID_TOKEN

O servidor valida o token com o Firebase Admin SDK e obtém o UID diretamente da credencial verificada. Caso o token esteja ausente, seja inválido ou esteja expirado, a API retorna HTTP 401.

O endpoint **GET /health** é público e permite verificar a disponibilidade do servidor.

## Endpoints

Todas as rotas abaixo, exceto **/health**, exigem autenticação.

| Método | Caminho | Descrição |
|---|---|---|
| GET | /health | Verificação de disponibilidade |
| GET | /v1/atributos | Calcula notas dos atributos com base nos registros recentes |
| GET | /v1/treinos/recomendado | Recomenda um treino de acordo com perfil e desempenho |
| GET | /v1/estatisticas | Retorna resumo semanal, metas, sequência e próximo treino |
| GET | /v1/registros/:atributo | Retorna histórico e eficiência mensal do atributo |
| GET | /v1/exercicios | Lista exercícios; aceita o filtro opcional tipo=bola ou tipo=fisico |
| GET | /v1/exercicios/:id | Retorna os dados de um exercício |
| POST | /v1/meus-treinos | Cria um treino personalizado |
| GET | /v1/meus-treinos | Lista os treinos personalizados do usuário autenticado |
| GET | /v1/meus-treinos/:id | Retorna um treino personalizado |
| DELETE | /v1/meus-treinos/:id | Exclui um treino personalizado |

## Lógica de recomendação

O serviço de atributos calcula uma pontuação de 0 a 100 para cada resultado, considerando a proporção entre valor realizado e meta. A pontuação é limitada a 100; metas não positivas resultam em nota zero. Em seguida, os resultados disponíveis são consolidados por atributo.

A recomendação utiliza o perfil do atleta e as notas calculadas para priorizar o fundamento com menor desempenho registrado. Também considera nível, posição, locais de treino, foco (basquete, físico ou combinado) e tempo disponível para estimar a quantidade de exercícios. Os filtros são flexibilizados progressivamente quando não há opções suficientes.

Os parâmetros gerais do cálculo ficam em **src/config.ts**. Atualmente, a configuração define a quantidade de registros recentes considerados pelo cálculo de atributos e a versão da fórmula.

## Configuração local

Instale as dependências:

    npm install

Crie um arquivo **.env** local com as variáveis necessárias:

    PORT=3000
    ORIGEM_WEB=http://localhost:5173
    GOOGLE_APPLICATION_CREDENTIALS=./chave-firebase.json

- **PORT:** porta HTTP da API. O padrão do código é 3000.
- **ORIGEM_WEB:** origens permitidas pelo CORS. Mais de uma origem pode ser informada separada por vírgula.
- **GOOGLE_APPLICATION_CREDENTIALS:** caminho para o arquivo de credenciais de serviço reconhecido pelo Firebase Admin SDK.

O arquivo de credenciais deve pertencer ao projeto Firebase correto. Mantenha-o fora do controle de versão e nunca publique chaves privadas no repositório.

## Executar e compilar

Modo de desenvolvimento:

    npm run dev

Compilação TypeScript:

    npm run build

Executar a versão compilada:

    npm start

O script de inicialização utiliza **src/server.ts** em desenvolvimento e **dist/server.js** após a compilação.

## Banco de dados

A API utiliza as coleções do Firestore descritas em [../database/README.md](../database/README.md). O catálogo-base de exercícios está em **src/catalogo.ts**, e o script de carga está em **src/scripts/seed.ts**.
