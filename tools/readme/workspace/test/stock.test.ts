import assert from "node:assert/strict";
import { test } from "node:test";
import { Stock } from "../src/stock.ts";

const stock = Stock.fromCsv(`Code;Product;Category;Price;Quantity
A-001;Golden apples;Fruit;1,20;340
B-010;Parmigiano Reggiano;Cheese;24,90;12
B-011;Sweet Gorgonzola;Cheese;14,50;7`);

test("reads prices with a decimal comma", () => {
	assert.equal(stock.products.get("A-001")?.price, 1.2);
});

test("lists what is running low, cheapest first", () => {
	assert.deepEqual(stock.runningLow().map(p => p.code), ["B-011", "B-010"]);
});

test("adds up the value of the stock", () => {
	assert.equal(stock.value, 808.3);
});

test("refuses a code it does not know", () => {
	assert.throws(() => stock.add({ code: "1", name: "?", category: "Fruit", price: 0, quantity: 0 }), RangeError);
});
