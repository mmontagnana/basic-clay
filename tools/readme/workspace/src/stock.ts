import { parseCsv } from "./csv.ts";

export type Category = "Fruit" | "Cheese" | "Pantry";

export interface Product {
	code: string;
	name: string;
	category: Category;
	price: number;
	quantity: number;
}

const LOW_STOCK = 20;
const CODE = /^[A-Z]-\d{3}$/;

/** The products of the shop, and what is left of them. */
export class Stock {
	readonly products = new Map<string, Product>();

	static fromCsv(text: string): Stock {
		const stock = new Stock();
		for (const row of parseCsv(text, { separator: ";" })) {
			stock.add({ ...row, price: Number(row.price.replace(",", ".")) } as Product);
		}
		return stock;
	}

	add(product: Product): void {
		if (!CODE.test(product.code)) {
			throw new RangeError(`Not a product code: "${product.code}"`);
		}
		this.products.set(product.code, product);
	}

	// Cheapest first, so that the next order starts from there
	runningLow(limit = LOW_STOCK): Product[] {
		return [...this.products.values()]
			.filter(({ quantity }) => quantity < limit)
			.sort((a, b) => a.price - b.price);
	}

	get value(): number {
		let total = 0;
		for (const { price, quantity } of this.products.values()) {
			total += price * quantity;
		}
		return Math.round(total * 100) / 100;
	}
}
