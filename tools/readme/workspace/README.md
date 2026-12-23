# Pantry

Keeps track of what is on the shelves of a **small grocery shop**, from a
`products.csv` file. *No database needed.*

> Prices may have a decimal comma: `1,20` and `1.20` are the same.

## Usage

```ts
const stock = Stock.fromCsv(text);

for (const { name, quantity } of stock.runningLow()) {
	console.log(`${name}: ${quantity} left`);
}
```

## Categories

| Category | Products | Reorder below |
| -------- | -------: | ------------: |
| Fruit    |        2 |            50 |
| Cheese   |        2 |            10 |
| Pantry   |        2 |            20 |

## To do

- [x] Read the CSV files of the [supplier](https://example.com)
- [x] List what is running low
- [ ] Send the order by email
