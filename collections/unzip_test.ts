// Copyright 2018-2026 the Deno authors. MIT license.

import { assertEquals } from "@std/assert";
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


Deno.test({
  name: "unzip() handles triples",
  fn() {
    const triples: Array<[number, string, boolean]> = [
      [1, "foo", true],
      [4, "bar", false],
      [5, "lorem", true],
    ];
    assertEquals(unzip(triples), [
      [1, 4, 5],
      ["foo", "bar", "lorem"],
      [true, false, true],
    ]);
  },
});

Deno.test({
  name: "unzip() handles a single tuple",
  fn() {
    const single: Array<[number, string, boolean]> = [[1, "foo", true]];
    assertEquals(unzip(single), [[1], ["foo"], [true]]);
  },
});

Deno.test({
  name: "unzip() accepts readonly tuples",
  fn() {
    const pairs = [[1, "foo"], [2, "bar"]] as const;
    assertEquals(unzip(pairs), [[1, 2], ["foo", "bar"]]);

    const triples = [[1, "foo", true], [4, "bar", false]] as const;
    assertEquals(unzip(triples), [[1, 4], ["foo", "bar"], [true, false]]);
  },
});
