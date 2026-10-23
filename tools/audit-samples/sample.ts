import { readFile } from "node:fs/promises";
export default class Foo<T> implements Bar {
  private readonly MAX = 10;
  static #count = 0;
  constructor(public name: string) { super(); }
  async load(path: string): Promise<T | undefined> {
    const re = /^[a-z]+\d{2,}$/gi;
    const msg = `Hello ${this.name}`;
    console.log(Math.PI, process.env.HOME, JSON.stringify({ a: 1 }));
    return undefined as unknown as T;
  }
}
enum Color { Red, Green }
