// Copyright 2018-2026 the Deno authors. MIT license.
// This module is browser compatible.

/**
 * Builds N separate arrays from the given array of N-tuples, with the first
 * returned array holding all first tuple elements, the second one holding
 * all second elements, and so on. This is the inverse of
 * {@linkcode zip}, which accepts any number of iterables.
 *
 * Notes:
 * - The tuple width is taken from the first tuple. Elements missing from
 *   shorter tuples are `undefined` in the corresponding output array.
 * - For backwards compatibility, an empty input returns `[[], []]`, since
 *   the tuple width cannot be known when there are no tuples.
 *
 * @typeParam T The tuple type of the input elements.
 *
 * @param tuples The array of tuples to unzip.
 *
 * @returns A tuple containing one array per tuple position, each holding
 * the elements at that position across all input tuples.
 *
 * @example Basic usage
 * ```ts
 * import { unzip } from "@std/collections/unzip";
 * import { assertEquals } from "@std/assert";
 *
 * const parents = [
 *   ["Maria", "Jeff"],
 *   ["Anna", "Kim"],
 *   ["John", "Leroy"],
 * ] as [string, string][];
 *
 * const [moms, dads] = unzip(parents);
 *
 * assertEquals(moms, ["Maria", "Anna", "John"]);
 * assertEquals(dads, ["Jeff", "Kim", "Leroy"]);
 * ```
 *
 * @example With triples
 * ```ts
 * import { unzip } from "@std/collections/unzip";
 * import { assertEquals } from "@std/assert";
 *
 * const triples = [
 *   [1, "foo", true],
 *   [4, "bar", false],
 * ] as [number, string, boolean][];
 *
 * const [numbers, words, flags] = unzip(triples);
 *
 * assertEquals(numbers, [1, 4]);
 * assertEquals(words, ["foo", "bar"]);
 * assertEquals(flags, [true, false]);
 * ```
 */
export function unzip<T extends readonly unknown[]>(
  tuples: readonly T[],
): { -readonly [K in keyof T]: T[K][] } {
  const { length } = tuples;

  if (length === 0) {
    // Preserve the historical pair behaviour for empty input; the tuple
    // width is unknowable when there are no tuples to inspect.
    return [[], []] as unknown as { -readonly [K in keyof T]: T[K][] };
  }

  const width = tuples[0]!.length;
  const result = Array.from(
    { length: width },
    () => new Array<unknown>(length),
  ) as { -readonly [K in keyof T]: T[K][] };

  for (let i = 0; i < length; ++i) {
    const tuple = tuples[i] as readonly unknown[];
    for (let j = 0; j < width; ++j) {
      (result[j] as unknown[])[i] = tuple[j];
    }
  }

  return result;
}
