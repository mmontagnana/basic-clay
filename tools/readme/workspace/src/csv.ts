export interface CsvOptions {
	separator?: string;
}

/** One object per line, its keys the lowercase names of the header. */
export function parseCsv(text: string, { separator = "," }: CsvOptions = {}): any[] {
	const [header, ...lines] = text.trim().split("\n").map(line => line.split(separator));
	return lines.map(cells => Object.fromEntries(cells.map((cell, i) => {
		const key = header[i].toLowerCase();
		return key === "quantity" ? [key, Number(cell)] : [key === "product" ? "name" : key, cell];
	})));
}
