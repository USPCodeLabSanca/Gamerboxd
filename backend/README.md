# Backend do Gamerboxd

## ⚙️ Principais Tecnologias Utilizadas
- [FastAPI (Python)](https://fastapi.tiangolo.com/)
- [asyncpg (Python)](https://magicstack.github.io/asyncpg/current/)
- [Postgresql](https://www.postgresql.org/docs/current/)

## 🔐 Variáveis de ambiente
1. Na pasta raiz `/backend`, crie o arquivo `.env` e atribua as variáveis de ambiente do banco de dados conforme o arquivo `docs/.env.example` mostra

_Nunca inclua este arquivo em um commit!_

## 📝 Como rodar o backend localmente

Há duas alternativas para rodar o backend para desenvolvimento: com [venv e pgadmin](#a-usando-ambiente-virtual-e-pgadmin) ou com [docker](#b-usando-docker).

### A. Usando ambiente virtual e pgadmin

#### 1. Criar o ambiente virtual
1. Entre na pasta do backend: `cd /backend`
2. No terminal, crie o ambiente virtual com `python3 -m venv .venv`
3. Ative o ambiente no terminal com `source .venv/bin/activate`
4. Deve aparecer um _(.venv)_ no inicio da sua linha do terminal
5. Na sua IDE, certifique-se que o interpretador de python utilizado é o da .venv
6. Uma vez dentro do ambiente virtual, instale as bibliotecas utilizadas no projeto com `pip install -r requirements.txt`
7. Para desativar o ambiente, use no terminal `deactivate`


#### 2. Configurando o pgadmin
1. Siga as instruções do [site oficial](https://www.pgadmin.org/download/) para baixar o aplicativo do pgadmin
2. Rode o comando `sudo apt install postgresql postgresql-contrib` para baixar as funcionalidades do postgres no seu computador
3. Para acertar a senha do seu postgres rode o comando `sudo -i -u postgres psql`
4. Deve aparecer `postgres=#` no inicio da linha
5. Para configurar sua senha, digite `\password postgres`
6. Insira a senha
7. Para sair do modo `postgres=#`, use o comando `\q`
8. Coloque a senha que você definiu no campo `VM_PASS` do `.env`
9. Abra o app do pgadmin
10. Clique em criar um novo servidor
11. O nome do seu novo servidor não importa
12. Abra a aba connection, o hostname é `localhost`, a port é `5432`, o username é `postgres` e a password é a que você definiu nos comandos acima.


#### 3. Rodando o app
1. Vá para a pasta do código fonte `cd /src`
2. Rode a api + db com o comando `fastapi dev`
3. Acesse a api em [http://127.0.0.1:8000](http://127.0.0.1:8000)


### B. Usando docker

#### 1. Instalação do docker
1. Cerifique-se de ter [Docker](https://docs.docker.com/engine/install/) ou [Docker Desktop](https://docs.docker.com/desktop/) instalado.

2. Para iniciar o backend: (_Se estiver usando, Docker Desktop deve estar aberto_)

```bash
docker compose -f docker-compose.dev.yaml up -d
```

3. Acesse a api em [http://127.0.0.1:8000](http://127.0.0.1:8000)

4. Para parar:

```bash
docker compose -f docker-compose.dev.yaml down
```

## 📝 Como rodar o backend em produção

### Usando docker

#### 1. Instalação do docker
1. Cerifique-se de ter [Docker](https://docs.docker.com/engine/install/) ou [Docker Desktop](https://docs.docker.com/desktop/) instalado.

2. Dê build nas imagens:
```bash
docker compose -f docker-compose.prod.yaml build
```

3. Para iniciar o backend: (_Se estiver usando, Docker Desktop deve estar aberto_)

```bash
docker compose -f docker-compose.prod.yaml up -d
```

4. Acesse a api em [http://127.0.0.1:8000](http://127.0.0.1:8000)

5. Para parar:

```bash
docker compose -f docker-compose.prod.yaml down
```

6. **Atenção** Periodicamente, rodar:

```bash
docker system prune
```

para descartar imagens desatualizadas e não utilizadas