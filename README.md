# Estampas de A a Z — Sistema de gestão

Sistema de gestão (ERP + CRM) da **Estampas de A a Z**: painel, pedidos, propostas com PDF, clientes, produtos e preços, estoque de insumos, compras, financeiro e fornecedores.

- **Site:** hospedado de graça no GitHub Pages.
- **Login e dados:** Firebase (plano gratuito *Spark*, sem cartão de crédito): Authentication para o login e Cloud Firestore para os dados.
- **Artes dos clientes:** reduzidas e guardadas no próprio Firestore, para não depender do Cloud Storage (que hoje exige o plano pago Blaze).

> O código deste repositório é público (exigência do GitHub Pages gratuito), mas **os dados da empresa não ficam aqui**: ficam no Firebase, protegidos por login e pelas regras de segurança.

---

## Passo a passo da configuração (uma vez só, ~20 minutos)

### 1. Criar o projeto no Firebase
1. Acesse <https://console.firebase.google.com> com a sua conta Google e clique em **Criar um projeto**.
2. Nome: `estampas-de-a-a-z`. Pode desativar o Google Analytics.
3. Mantenha o plano **Spark (sem custo)**. Não é preciso cadastrar cartão.

### 2. Ativar o login
1. No menu, **Criação › Authentication › Vamos começar**.
2. Em **Método de login**, ative **E-mail/senha** (só a primeira opção) e salve.
3. Em **Usuários › Adicionar usuário**, crie o login de cada sócio (e-mail + senha com pelo menos 6 caracteres).
4. Em **Configurações › Domínios autorizados**, clique em **Adicionar domínio** e informe `estampasaaz.github.io`.

### 3. Criar o banco de dados
1. **Criação › Firestore Database › Criar banco de dados**.
2. Local: **southamerica-east1 (São Paulo)**. Modo: **produção**.
3. Abra a aba **Regras**, apague o conteúdo e cole o arquivo [`firestore.rules`](firestore.rules) deste repositório.
4. Troque `EMAIL_DO_SOCIO_1@gmail.com` e `EMAIL_DO_SOCIO_2@gmail.com` pelos e-mails criados no passo 2 e clique em **Publicar**.
   Só esses e-mails conseguem ler e gravar dados.

### 4. Ligar o site ao Firebase
1. Em **⚙ Configurações do projeto › Geral › Seus apps**, clique no ícone **Web `</>`**, dê o nome `site` e registre (não precisa marcar Hosting).
2. Copie os valores de `firebaseConfig` que aparecem na tela.
3. Aqui no GitHub, abra o arquivo [`firebase-config.js`](firebase-config.js), clique no lápis (**Edit**), substitua os valores e clique em **Commit changes**.

### 5. Publicar o site
1. No GitHub, **Settings › Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e salve.
3. Em 1–2 minutos o site fica no ar em **https://estampasaaz.github.io/estampas-de-a-a-z/**.

### 6. Trazer os dados do sistema anterior
1. No sistema que está no Claude, abra **Empresa e dados › Exportar e backup › Backup completo (.json)**.
2. No site novo, entre com seu login, abra **Empresa e dados › Restaurar backup**, escolha o arquivo e confirme.
   (Artes anexadas no sistema anterior não vêm no backup; anexe de novo se precisar.)

---

## Limites do plano gratuito
Bem acima do uso de uma empresa pequena:
- Firestore: 1 GiB de dados, 50 mil leituras e 20 mil gravações por dia.
- Authentication: e-mail e senha sem custo.
- GitHub Pages: site estático gratuito em repositório público.

Se algum dia o limite for atingido, o Firebase apenas pausa o serviço até o dia seguinte — nada é cobrado no plano Spark.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O sistema (telas e regras de negócio) |
| `firebase.js` | Login, banco de dados, artes e downloads |
| `firebase-config.js` | Chaves públicas do seu projeto Firebase (preencher no passo 4) |
| `firestore.rules` | Regras de segurança (colar no Firebase no passo 3) |
| `logo.png` | Logo da empresa |

## Backup
Faça de vez em quando **Empresa e dados › Backup completo (.json)** e guarde o arquivo no seu computador ou Google Drive.
