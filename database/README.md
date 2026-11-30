# Banco de Dados — ApexHoops

O ApexHoops utiliza o **Cloud Firestore**, banco de dados NoSQL do Firebase. As aplicações Web e Mobile conectam-se ao mesmo projeto Firebase, enquanto a API utiliza o Firebase Admin SDK para consultar e atualizar os dados necessários às funcionalidades de treinamento.

A autenticação das contas é gerenciada pelo **Firebase Authentication**. O UID gerado pelo serviço é utilizado para identificar o documento de cada usuário no Firestore.

## Estrutura lógica

    usuarios/
      {uid}/
        dados do perfil do atleta
        registros/
          {registroId}
        treinos/
          {treinoId}

    exercicios/
      {exercicioId}

## Coleções e documentos

### usuarios/{uid}

Documento de perfil do atleta, identificado pelo UID do Firebase Authentication. Reúne dados pessoais e esportivos utilizados pelas telas, pelos filtros e pela personalização dos treinos.

Entre os campos previstos/utilizados no projeto estão nome, e-mail, código de usuário, data de nascimento, altura, peso, experiência, posição, mão dominante e nível. Também podem existir informações de preferência e configuração de treino, como foco, frequência, tempo disponível, locais de prática e habilidades de interesse.

### usuarios/{uid}/registros/{registroId}

Subcoleção com os resultados de sessões realizadas. Cada registro identifica o treino, a data e os exercícios executados. Os resultados podem conter o tipo de exercício, o atributo trabalhado, a forma de medição, a meta e o valor realizado.

Esses dados alimentam o cálculo das notas por atributo, o histórico de evolução e as estatísticas semanais.

### usuarios/{uid}/treinos/{treinoId}

Subcoleção com os treinos personalizados criados pelo atleta. Cada documento guarda o nome, a lista de exercícios selecionados e a data de criação. Os dados são vinculados ao UID do usuário autenticado.

### exercicios/{exercicioId}

Coleção global de exercícios utilizada para montar e recomendar treinos. Os documentos podem incluir nome, tipo (bola ou físico), atributo, medição, meta, nível, posições, locais, instruções, vídeo, objetivo, equipamentos e informações de progressão e segurança.

O catálogo-base mantido no código está em **backend/src/catalogo.ts**. O script **backend/src/scripts/seed.ts** é utilizado para inserir ou atualizar os documentos da coleção.

## Autenticação e acesso

- O Firebase Authentication gerencia cadastro, login e identidade dos usuários.
- As aplicações clientes utilizam o SDK do Firebase para autenticação e operações compatíveis com suas funcionalidades.
- A API valida o ID token com o Firebase Admin SDK antes de executar as rotas protegidas.
- Nas operações da API, o UID é extraído do token verificado, evitando confiar em um identificador de usuário enviado livremente pelo cliente.

## Observações

O modelo é orientado a documentos e coleções; portanto, não utiliza tabelas relacionais ou scripts SQL como estrutura principal. Os campos podem evoluir conforme as funcionalidades, mantendo compatibilidade entre Web, Mobile e API.

As credenciais privadas do Firebase Admin e os arquivos de ambiente preenchidos devem permanecer fora do GitHub. Consulte também o [README do backend](../backend/README.md) para detalhes da integração e das rotas.
