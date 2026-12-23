"""Prints the products that are running low."""

import csv
from dataclasses import dataclass
from pathlib import Path

LOW_STOCK = 20


@dataclass(frozen=True)
class Product:
    code: str
    name: str
    quantity: int

    @property
    def running_low(self) -> bool:
        return self.quantity < LOW_STOCK


def read(path: Path) -> list[Product]:
    with path.open(encoding="utf-8") as file:
        rows = csv.DictReader(file, delimiter=";")
        return [Product(r["Code"], r["Product"], int(r["Quantity"].replace(".", ""))) for r in rows]


if __name__ == "__main__":
    for product in filter(lambda p: p.running_low, read(Path("data/products.csv"))):
        print(f"{product.code}  {product.name:<40} {product.quantity:>4}")
