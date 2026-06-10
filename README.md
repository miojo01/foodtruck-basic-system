# 🚚 FoodTruck - Sistema de Cardápio Digital & Painel Admin

Este é um sistema web completo desenvolvido para lanchonetes e food trucks. Ele é dividido em duas partes principais: uma **Landing Page pública** onde os clientes podem ver o cardápio e enviar mensagens, e um **Painel Administrativo** protegido por login para gerenciamento do conteúdo.

---

## 🚀 Funcionalidades

### 🌐 Área do Cliente (Landing Page)
* **Design Premium & Responsivo:** Visual atraente adaptado para celulares, tablets e computadores.
* **Cardápio Online Dinâmico:** Exibição interativa de categorias e produtos carregados diretamente do banco de dados.
* **Formulário de Contato:** Envio direto de mensagens para a equipe administrativa.

### 🛡️ Painel Administrativo
* **Autenticação Segura:** Login protegido por token JWT (JSON Web Token) e senhas criptografadas com `bcrypt`.
* **Dashboard Resumido:** Estatísticas rápidas da quantidade de produtos e mensagens recebidas.
* **CRUD completo:**
  * **Categorias:** Criação, edição e exclusão de categorias para organizar os produtos.
  * **Produtos:** Cadastro de itens com nome, descrição, preço, categoria e URL da imagem.
  * **Mensagens:** Leitura de mensagens completas através de um modal interativo e exclusão das mesmas.
  * **Usuários:** Gerenciamento de administradores autorizados a acessar o painel.

---

## 🛠️ Tecnologias Utilizadas

### Frontend (SPA Estática)
* **HTML5** & **CSS3** (Variáveis CSS, CSS Grid e Flexbox).
* **JavaScript (Vanilla JS)** para requisições assíncronas com a Fetch API.
* **Lucide Icons** para ícones modernos.
* **Google Fonts** (fontes *Outfit* e *Playfair Display*).

### Backend (REST API)
* **Node.js** com o framework **Express**.
* **MySQL** como banco de dados relacional.
* **JWT (jsonwebtoken)** para autenticação de rotas.
* **Bcrypt** para criptografia de senhas.
* **CORS** e **Dotenv**.

---

## 📦 Como Rodar o Projeto Localmente

### Pré-requisitos
* Node.js instalado em sua máquina.
* Servidor MySQL ativo (como XAMPP, WampServer ou instalação direta do MySQL).

### 1. Configurando o Banco de Dados
1. Crie um banco de dados MySQL chamado `foodtruck_db`.
2. Configure o arquivo `.env` na pasta `backend` com as suas credenciais locais do MySQL. Exemplo:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=sua_senha
   DB_NAME=foodtruck_db
   JWT_SECRET=sua_chave_secreta_super_segura
   ```

### 2. Instalando Dependências e Executando o Backend
Abra o terminal na pasta `backend/` e execute:
```bash
# Instalar as dependências do Node.js
npm install

# Executar o script de seed para criar as tabelas e dados iniciais
npm run seed

# Iniciar o servidor de desenvolvimento
npm run dev
```
O servidor estará rodando em `http://localhost:3000`.

### 3. Executando o Frontend
O frontend é totalmente estático. Basta abrir o arquivo `frontend/index.html` em qualquer navegador de sua preferência.

* Para acessar a landing page: abra [index.html](frontend/index.html).
* Para acessar o painel administrativo: abra [login.html](frontend/login.html) e use as credenciais de teste abaixo.

---

## 🔐 Credenciais de Teste (Administrador Padrão)

O script de `seed` cria o seguinte usuário administrador por padrão:
* **E-mail:** `admin@foodtruck.com`
* **Senha:** `admin123`
