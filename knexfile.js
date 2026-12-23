// Update with your config settings.

const postgresConnection = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
};

module.exports = {
  development: {
    client: "sqlite3",
    connection: {
      filename: "./src/app/database/db.sqlite"
    },
    migrations: {
      directory: "./src/app/database/migrations"
    },
    useNullAsDefault: true
  },

  test: {
    client: "sqlite3",
    connection: {
      filename: "./src/app/database/test.sqlite"
    },
    migrations: {
      directory: "./src/app/database/migrations"
    },
    useNullAsDefault: true
  },

  staging: {
    client: "postgresql",
    connection: postgresConnection,
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      directory: "./src/app/database/migrations",
      tableName: "knex_migrations"
    }
  },

  production: {
    client: "postgresql",
    connection: postgresConnection,
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      directory: "./src/app/database/migrations",
      tableName: "knex_migrations"
    }
  }
};
