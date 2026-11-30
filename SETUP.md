# Setup

This project has a React/Vite web client and a Node/Express API. It requires:

- Node.js 22.12 or newer
- PostgreSQL 14 or newer
- npm (installed with Node.js)

Run the commands from the project root.

## 1. Install Node.js

### macOS

```bash
brew install node@22
brew link --overwrite node@22
node --version
npm --version
```

### Linux

Using [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 22
nvm use 22
node --version
npm --version
```

For a system package instead, use your distribution's Node.js 22 package and confirm `node --version` reports 22.12 or newer.

### Windows

Install Node.js 20+ with the official installer or `nvm-windows`. In a new PowerShell terminal:

```powershell
node --version
npm --version
```

## 2. Install and start PostgreSQL

### macOS

```bash
brew install postgresql@14
brew services start postgresql@14
```

Use your installed PostgreSQL version instead if a newer one was chosen.

### Linux

For Debian/Ubuntu:

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

For local peer authentication, create a PostgreSQL role matching your Linux user and
the development databases:

```bash
sudo -u postgres createuser --createdb "$USER"
sudo -u postgres createdb -O "$USER" icemixers
sudo -u postgres createdb -O "$USER" icemixers_ci
sudo -u postgres psql -d icemixers -c "ALTER SCHEMA public OWNER TO \"$USER\""
sudo -u postgres psql -d icemixers_ci -c "ALTER SCHEMA public OWNER TO \"$USER\""
```

Use a Unix socket in `server/.env` on Linux:

```dotenv
DATABASE_URL="postgresql://YOUR_LINUX_USER@localhost/icemixers?host=/var/run/postgresql&schema=public"
```

For Fedora/RHEL, use the distribution's PostgreSQL packages and start the `postgresql` service.

### Windows

Install PostgreSQL 14+ with the official Windows installer. Keep the PostgreSQL bin directory on `PATH`, start the PostgreSQL service, and open **SQL Shell (psql)**.

Create the databases using psql:

```sql
CREATE DATABASE icemixers;
CREATE DATABASE icemixers_ci;
```

`icemixers_ci` is optional for normal use, but is used by the server test suite.

## 3. Configure the server

Copy the example environment file:

**macOS / Linux**

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**Windows PowerShell**

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit `server/.env` and set at minimum:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/icemixers?schema=public"
JWT_SECRET="replace-with-a-random-string-at-least-32-characters"
CLIENT_ORIGIN="http://localhost:5173"
PORT=4000
SEED_ADMIN_EMAIL="you@example.com"
SEED_ADMIN_PASSWORD="choose-a-strong-password"
```

Replace `USER` and `PASSWORD` with your PostgreSQL username and password.

## 4. Install dependencies

**macOS / Linux / Windows**

```bash
npm run install:all
```

## 5. Prepare the database

**macOS / Linux / Windows**

```bash
cd server
npx prisma generate
npx prisma migrate deploy
npm run db:seed
cd ..
```

The seed creates the sample catalog, delivery areas, discount codes, and the admin account configured in `server/.env`.

## 6. Start the project

**macOS / Linux / Windows**

```bash
npm run dev
```

Open:

- Web app: http://localhost:5173
- API health check: http://localhost:4000/api/health

The API and web app stop with `Ctrl+C`.

## Login

Use the `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` values from `server/.env`.

Do not reuse the example password. Sample discount codes are `WELCOME10` and `FLAT50`.

## Optional: run tests

Configure `TEST_DATABASE_URL` if the test database is not `postgresql://<current-user>@localhost:5432/icemixers_ci`.

```bash
npm test
```

The server tests truncate `icemixers_ci`, so do not use the main `icemixers` database for tests.

## Common fixes

- **API proxy returns HTTP 502:** make sure PostgreSQL is running and `DATABASE_URL` is correct.
- **Database connection error:** verify the database exists and the username/password are valid.
- **Port already in use:** stop the process using port 4000 or 5173, or change `PORT` in `server/.env`.
