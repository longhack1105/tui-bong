/** Nối các class Tailwind, bỏ giá trị rỗng/false. */
export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
