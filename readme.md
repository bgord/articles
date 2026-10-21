# koar

[![Deploy](https://github.com/bgord/koar/actions/workflows/deploy-server.yml/badge.svg)](https://github.com/bgord/koar/actions/workflows/deploy-server.yml)

[![Healthcheck](https://github.com/bgord/koar/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/bgord/koar/actions/workflows/healthcheck.yml)

[Check status](https://bgord.github.io/statuses/history/koar)

## Configuration:

Clone the repository

```
git clone git@github.com:bgord/koar.git --recurse-submodules
```

Install packages

```
bun i
```

Create env files

```
cp .env.example .env.local
cp .env.example .env.test
```

Start the app

```
./bgord-scripts/server-start-local.sh
```

Run the tests

```
./bgord-scripts/test.sh
```

Generate production master key

Master key fils hould include 64 hex characters

```
bun run bgord-scripts/secrets-encrypt.ts --master-key /run/master-key.txt --input /project/path/.env.production --output /project/path/infra/secrets.enc
```

## Domain:

```
modules/  [error opening dir]
