// Copyright 2018-2026 the Deno authors. MIT license.

import { assertEquals } from "@std/assert";
import { assertType, type IsExact } from "@std/testing/types";
import { unzip } from "./unzip.ts";

function unzipTest<T, U>(
  input: [Array<[T, U]>],
  expected: [Array<T>, Array<U>],
  message?: string,
) {
  const actual = unzip(...input);
  assertEquals(actual, expected, message);
}

Deno.test({
  name: "unzip() handles no mutation",
  fn() {
    const zipped: Array<[number, boolean]> = [
      [1, true],
      [2, false],
      [3, true],
    ];
    unzip(zipped);

    assertEquals(zipped, [
      [1, true],
      [2, false],
      [3, true],
    ]);
  },
});

Deno.test({
  name: "unzip() accepts readonly tuples",
  fn() {
    const pairs = [[1, "foo"], [2, "bar"]] as const;
    const result = unzip(pairs);

    assertType<IsExact<typeof result, [(1 | 2)[], ("foo" | "bar")[]]>>(true);
    assertEquals(result, [[1, 2], ["foo", "bar"]]);

    const [numbers, strings] = unzip<number, string>(pairs);
    numbers.push(3);
    strings.push("baz");
    assertEquals(numbers, [1, 2, 3]);
    assertEquals(strings, ["foo", "bar", "baz"]);
  },
});

Deno.test({
  name: "unzip() handles empty input",
  fn() {
    unzipTest(
      [[]],
      [[], []],
    );
  },
});

Deno.test({
  name: "unzip() handles unzips",
  fn() {
    unzipTest(
      [
        [
          [1, "foo"],
          [4, "bar"],
          [5, "lorem"],
        ],
      ],
      [
        [1, 4, 5],
        ["foo", "bar", "lorem"],
      ],
    );
    unzipTest(
      [
        [
          [true, false],
        ],
      ],
      [
        [true],
        [false],
      ],
    );
    unzipTest(
      [
        [
          [undefined, "foo"],
          [5, null],
          [undefined, "asdf"],
          [null, false],
          [1.2, ""],
        ],
      ],
      [
        [undefined, 5, undefined, null, 1.2],
        ["foo", null, "asdf", false, ""],
      ],
    );
  },
});
