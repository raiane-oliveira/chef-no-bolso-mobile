# ChefNoBolso Mobile — React Native + Node.js + MongoDB

Aplicativo Expo SDK 58 integrado à mesma API e ao mesmo banco da versão React web. O mobile acessa a API por HTTP; somente o backend possui conexão e credenciais do MongoDB.

## Executar no celular (Expo Go)

Requisitos: Node.js, Expo Go compatível com SDK 58 e computador/celular na mesma rede Wi-Fi.

**Terminal 1 — API e banco**, na pasta `../chef-no-bolso/backend`:

```powershell
npm ci
npm run local
```

`local` reutiliza um MongoDB disponível em `127.0.0.1:27017`. Se não houver serviço, inicia um MongoDB de desenvolvimento com dados persistidos em `backend/.local-mongodb/`. No Windows, prefere o executável de uma instalação oficial em `C:\Program Files\MongoDB\Server`. A primeira execução sem instalação pode baixar o MongoDB; políticas de Controle de Aplicativo do Windows podem bloquear esse executável. Nesse caso, use a instalação oficial ou um servidor autorizado, sem desativar a política.

O comando imprime os endereços da API na rede. Abra `http://IP_DO_COMPUTADOR:3333/health` no navegador do celular: deve retornar `{"status":"ok"}`.

**Terminal 2 — mobile**, nesta pasta:

```powershell
npm ci
npm start -- --lan
```

Escaneie o QR code com o Expo Go. No modo LAN, o aplicativo detecta o computador do Expo e usa sua porta 3333. Não coloque `localhost` como URL da API no celular: ele aponta para o próprio aparelho.

Se precisar informar o endereço manualmente:

```powershell
Copy-Item .env.example .env
```

Edite `.env`: `EXPO_PUBLIC_API_URL=http://IP_DO_COMPUTADOR:3333`. Reinicie o Expo com `npm start -- --clear --lan`. Para emulador Android, pode usar `http://10.0.2.2:3333`; para navegador no computador, `http://localhost:3333`. Um túnel do Expo não publica automaticamente a API: nesse caso, configure uma URL da API acessível pelo celular.

Se `/health` não abrir no celular, confira rede, IP, isolamento de clientes do Wi-Fi e a permissão de rede privada do Node.js no firewall do Windows. As portas usadas são 3333 (API) e 8081 (Expo). O MongoDB fica acessível somente ao computador.

## Contas iniciais

### Alternativa com MongoDB Atlas

Crie um cluster gratuito, um usuário de banco e adicione seu IP em Network Access. Em Connect → Drivers, copie a URI. Coloque-a em `../chef-no-bolso/backend/.env`, no campo `MONGODB_URI`, com `/chef-no-bolso` antes do `?`. Execute `npm start` na pasta do backend. O mobile continua usando o IP local da API; não recebe a URI nem a senha do Atlas.

Para testar contra o Atlas: `npm run test:configured` no backend. O comando cria e remove um banco exclusivo `chef_mobile_test_<identificador>` e não altera o banco `chef-no-bolso`.

| Perfil | Email | Senha |
| --- | --- | --- |
| Cliente | `cliente1@email.com` | `123456` |
| Outro cliente | `cliente2@email.com` | `123456` |
| Administrador | `admin@email.com` | `123456` |

Crie o entregador pela tela administrativa **Entregadores**, com email e senha próprios. Cadastre-o antes de fazer um pedido de entrega para testar a atribuição automática. A API original atribui entregadores ao criar o pedido; ela não reatribui pedidos anteriores automaticamente.

## Roteiro de validação

1. Entre como administrador. Crie/edite um produto e confira sua atualização no cardápio. Cadastre um entregador.
2. Saia e entre como cliente (ou cadastre uma nova conta). Confira categorias e busca por nome.
3. Abra um produto, altere a quantidade, adicione uma observação e coloque na sacola.
4. Escolha entrega e informe endereço, ou escolha retirada/consumo no local. Confira o total e finalize.
5. Confira o pedido salvo em **Pedidos**. Feche e reabra o app para verificar sessão e persistência. O carrinho só é limpo após sucesso da API; falhas preservam os itens.
6. Entre como entregador. Abra **Minhas entregas**, conclua o pedido e confira a aba de finalizadas.
7. Volte ao cliente e confira o status **Entregue**. As listas de pedidos/entregas atualizam a cada 15 segundos enquanto estão montadas.
8. Entre como outro cliente: ele não deve ver os pedidos do primeiro. O administrador vê todos.
9. Abra o frontend React original apontando para esta mesma API: usuários, produtos e pedidos são compartilhados.

## Verificações técnicas

```powershell
npx tsc --noEmit
npm run lint
npx expo export --platform android --platform web
```

No backend, `npm run test:unit` executa cinco testes de regressão sem precisar de banco. `npm test` exercita cadastro/login, autorização, produtos, pedidos, isolamento entre clientes, entrega e exclusões em um MongoDB separado e descartável. Os testes não usam o banco da demonstração. Para executá-los, é necessário um MongoDB autorizado. Com Atlas, preencha `MONGODB_URI` e use `npm run test:configured`; o teste usa um banco aleatório e remove apenas esse banco ao encerrar.

O projeto preserva os elementos de apresentação da versão anterior (informações da loja, fidelidade e convite a cupons); a versão web original também não implementa esses fluxos completos. A integração cobre catálogo, autenticação, carrinho/pedidos, administração e entregas.

Documentação: [variáveis no Expo](https://docs.expo.dev/guides/environment-variables/), [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [MongoDB no Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/).
