const express = require("express");
const cors = require("cors");
const { isCelebrateError } = require("celebrate");
const routes = require("./app/routes");
const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);
app.use((err, request, response, next) => {
  if (!isCelebrateError(err)) {
    return next(err);
  }

  const validation = {};
  const messages = [];

  for (const [segment, joiError] of err.details.entries()) {
    validation[segment] = {
      source: segment,
      keys: joiError.details.map(detail => detail.path.join(".")),
      message: joiError.message
    };
    messages.push(joiError.message);
  }

  return response.status(400).json({
    statusCode: 400,
    error: "Bad Request",
    message: messages.join("; "),
    validation
  });
});

module.exports = app;
