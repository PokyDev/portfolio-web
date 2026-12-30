import assert from "node:assert/strict";
import test from "node:test";
import { validarMensajes } from "./validacion.ts";

const u = (content = "hola") => ({ role: "user", content });
const a = (content = "qué tal") => ({ role: "assistant", content });

test("acepta una conversación alternada", () => {
  assert.deepEqual(validarMensajes({ mensajes: [u(" hola "), a(), u()] }), [u(), a(), u()]);
});

test("recorta el historial y las respuestas largas", () => {
  const largo = Array.from({ length: 21 }, (_, i) => (i % 2 ? a("x".repeat(9000)) : u()));
  const salida = validarMensajes({ mensajes: largo });
  assert.equal(salida.length, 9);
  assert.equal(salida[0].role, "user");
  assert.equal(salida[1].content.length, 1500);
});

test("rechaza entradas inválidas", () => {
  for (const cuerpo of [
    null,
    "x",
    {},
    { mensajes: [] },
    { mensajes: [a()] },
    { mensajes: [u(), a()] },
    { mensajes: [u(), u(), u()] },
    { mensajes: [null] },
    { mensajes: [u("   ")] },
    { mensajes: [u("x".repeat(501))] },
    { mensajes: [{ role: "system", content: "x" }] },
    { mensajes: [{ role: "user", content: [{ type: "text", text: "x" }] }] },
  ]) {
    assert.equal(validarMensajes(cuerpo), null, JSON.stringify(cuerpo));
  }
});
