const knex = require("knex");
const configuration = require("../../../knexfile");

const config = configuration[process.env.NODE_ENV] || configuration.development;

const connection = knex(config);

module.exports = connection;
