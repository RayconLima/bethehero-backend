const request = require("supertest");
const app = require("../../src/app");
const connection = require("../../src/app/database/connection");
describe("ONG", () => {
  beforeEach(async () => {
    await connection.migrate.rollback();
    await connection.migrate.latest();
  });

  afterAll(async () => {
    await connection.destroy();
  });

  it("Should be able to create a new ONG", async () => {
    const response = await request(app)
      .post("/ongs")
      .send({
        name: "VirtualMax",
        email: "virtualmax2@gmail.com",
        whatsapp: "92994744860",
        city: "Manaus",
        uf: "AM"
      });

    expect(response.body).toHaveProperty("id");
    expect(response.body.id).toHaveLength(8);
  });

  it("Should return the validation message when required fields are missing", async () => {
    const response = await request(app)
      .post("/ongs")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('"name" is required');
    expect(response.body.validation.body.message).toContain('"name" is required');
  });

  it("Should return the validation message when the session ID is missing", async () => {
    const response = await request(app)
      .post("/sessions")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('"id" is required');
  });

  it("Should return the validation message when incident fields are missing", async () => {
    const response = await request(app)
      .post("/incidents")
      .set("Authorization", "test-ong")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('"title" is required');
  });
});
