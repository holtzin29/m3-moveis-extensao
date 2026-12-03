# R2 Móveis Planejados

Site da **R2 Móveis Planejados**, marcenaria de móveis sob medida do Vale do Itajaí (SC), feito como projeto de extensão da disciplina de Programação Web da UNIVALI.

O site apresenta os projetos da marcenaria, os serviços e o passo a passo do atendimento, e recebe pedidos de orçamento. Cada pedido abre uma conversa no WhatsApp do Reginaldo (dono da R2) e também fica salvo no banco, para ele consultar na **Área do marceneiro**.

## Links

| O quê | Link |
| --- | --- |
| Site (front-end) | https://holtzin29.github.io/m3-moveis-extensao/ |
| Área do marceneiro | https://holtzin29.github.io/m3-moveis-extensao/admin.html |
| API (back-end) | https://r2-moveis-api.onrender.com/api |

> A API está no plano gratuito do Render: depois de 15 minutos sem uso ela "dorme", e a primeira chamada seguinte demora uns 50 segundos para responder. O site em si (GitHub Pages) não para.

## Tecnologias

| Parte | Tecnologia | Onde roda | Pasta |
| --- | --- | --- | --- |
| Front-end | HTML, CSS e JavaScript (sem framework) | GitHub Pages | raiz (`index.html`, `admin.html`, `styles/`, `scripts/`, `imagem/`) |
| Back-end (API) | Node.js + Express | Render | `backend/` |
| Banco de dados | MongoDB Atlas (cluster gratuito M0) | nuvem do Atlas | script em `backend/seed.js` |

Bibliotecas do back-end: `express`, `cors`, `dotenv` e `mongodb`.

## Como o front e o back se conectam

```
Navegador ──► GitHub Pages (index.html, admin.html)
                 │  fetch (JSON)
                 ▼
            API no Render (Express) ──► MongoDB Atlas
```

- O endereço da API fica em `scripts/api.js`. No site publicado ele usa `https://r2-moveis-api.onrender.com`; rodando no PC usa `http://127.0.0.1:3000`.
- **Formulário de orçamento** (`scripts/scripts.js`): manda o pedido para `POST /orcamentos` e abre o WhatsApp da R2 com a mensagem pronta.
- **Área do marceneiro** (`scripts/admin.js`): manda a senha no cabeçalho `senha` para `GET /orcamentos` e mostra os pedidos em cards. Em cada card, o telefone abre o WhatsApp do cliente com uma mensagem pronta e a lixeira apaga o pedido (`DELETE /orcamentos/:id`).
- A API só aceita chamadas do endereço configurado em `ORIGEM_FRONT` (CORS).
- As fotos ficam no front, em `imagem/imagens/`; o banco guarda só o caminho.

## Rodando no computador

### Requisitos

- Node.js 20 ou mais novo
- VS Code com a extensão **Live Server**
- Uma conta gratuita no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

### 1. Banco no MongoDB Atlas

1. Crie um cluster gratuito (M0).
2. Em **Database Access**, crie um usuário com senha.
3. Em **Network Access**, libere o acesso (`0.0.0.0/0`, necessário para o Render).
4. Em **Connect → Drivers**, copie a string de conexão.

### 2. Configurar o `.env`

Dentro de `backend/`, copie o modelo e preencha com os valores reais:

```bash
cd backend
cp .env.example .env
```

| Variável | Para que serve |
| --- | --- |
| `MONGODB_URI` | string de conexão do Atlas, com o usuário e a senha |
| `PORT` | porta local (3000). No Render ela é definida automaticamente |
| `ORIGEM_FRONT` | endereço do site que pode chamar a API (CORS). Local: `http://127.0.0.1:5500`; produção: `https://holtzin29.github.io` |
| `ADMIN_SENHA` | senha da Área do marceneiro (`admin.html`) |

O `.env` não vai para o GitHub (está no `.gitignore`).

### 3. Instalar, popular o banco e rodar a API

```bash
cd backend
npm install      # instala as dependências
npm run seed     # cria as coleções e insere os 13 projetos
npm run dev      # roda a API em http://localhost:3000 (reinicia ao salvar)
```

Em produção o Render usa `npm start`.

### 4. Rodar o front

Abra a pasta do projeto no VS Code, clique com o botão direito no `index.html` e escolha **Open with Live Server**. O site abre em `http://127.0.0.1:5500` e já conversa com a API local.

## Banco de dados

Banco `r2moveis` com duas coleções:

- `projetos`: `nome`, `categoria` (`cozinha`, `sala`, `escritorio`, `quarto`, `comercial` ou `bar`), `rotulo`, `imagem`, `alt`, `ordem`
- `orcamentos`: `nome` e `telefone` (obrigatórios), `cidade`, `ambiente`, `medidas`, `ideia` e `criadoEm` (preenchido pelo servidor)

O script `backend/seed.js` (`npm run seed`) apaga e recria os 13 projetos e garante que a coleção `orcamentos` exista.

## Rotas da API

| Método e rota | Para que serve | Resposta |
| --- | --- | --- |
| `GET /api` | testa se a API está no ar | 200, texto "API da R2 Móveis Planejados funcionando" |
| `GET /projetos` | lista os projetos (aceita `?categoria=cozinha`) | 200, array ordenado por `ordem` |
| `GET /projetos/:id` | um projeto pelo id | 200, ou 404 `{ "erro": "Projeto não encontrado" }` |
| `POST /orcamentos` | salva um pedido do formulário | 201 com o pedido, ou 400 `{ "erro": "Nome e telefone são obrigatórios" }` |
| `GET /orcamentos` | lista os pedidos, mais novos primeiro (cabeçalho `senha`) | 200, ou 401 com senha errada |
| `DELETE /orcamentos/:id` | apaga um pedido (cabeçalho `senha`) | 200 `{ "mensagem": "Pedido apagado" }`, 401 com senha errada ou 404 se não existir |

Erros inesperados respondem 500 `{ "erro": "Erro no servidor" }`.

## Acesso à Área do marceneiro

A Área do marceneiro pede só uma senha, sem usuário. Como ela mostra nome e telefone de clientes reais da R2 e este repositório é público, **a senha não fica no README**: ela foi enviada ao professor separadamente e está com o Reginaldo.

## Deploy

**Front-end (GitHub Pages):** Settings → Pages → Deploy from a branch → `main` / `(root)`. Cada merge na `main` publica o site de novo.

**Back-end (Render):** Web Service ligado a este repositório, plano Free.

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment:** `MONGODB_URI`, `ORIGEM_FRONT` (`https://holtzin29.github.io`) e `ADMIN_SENHA`

O serviço foi criado pelo link público do repositório, então **o Render não atualiza sozinho**: depois de um merge que mexe em `backend/`, é preciso clicar em **Manual Deploy → Deploy latest commit** no painel do Render. Mudanças só no front não precisam disso.

**Cache do navegador:** os arquivos CSS e JS são chamados com `?v=` no final (ex.: `scripts/admin.js?v=3`). Ao mudar um desses arquivos, aumente o número no `index.html` ou no `admin.html`, senão o navegador de quem já visitou o site continua usando a versão antiga.

## Equipe

- Salomão Patrick França Alves Panas
- Mauro Grippa Júnior
- Matheus Souza dos Santos
- Thiago Martins

Professor: Jhonatan Alves · UNIVALI · Programação Web · 2026
