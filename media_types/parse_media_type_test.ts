// Copyright 2018-2026 the Deno authors. MIT license.

import { assertEquals, assertThrows } from "@std/assert";
import { formatMediaType, parseMediaType } from "./mod.ts";

Deno.test({
  name: "parseMediaType()",
  fn() {
    const nameFoo = { "name": "foo" };
    const fixtures: [string, string, Record<string, string> | undefined][] = [
      [`form-data; name="foo"`, "form-data", nameFoo],
      [` form-data ; name=foo`, "form-data", nameFoo],
      [`FORM-DATA;name="foo"`, "form-data", nameFoo],
      [` FORM-DATA ; name="foo"`, "form-data", nameFoo],
      [` FORM-DATA ; name="foo"`, "form-data", nameFoo],
      [`form-data; key=value;  blah="value";name="foo" `, "form-data", {
        key: "value",
        blah: "value",
        name: "foo",
      }],
      [
        `application/x-stuff; title*=us-ascii'en-us'This%20is%20%2A%2A%2Afun%2A%2A%2A`,
        "application/x-stuff",
        {
          title: "This is ***fun***",
        },
      ],
      [
        `message/external-body; access-type=URL; ` +
        `URL*0="ftp://";` +
        `URL*1="cs.utk.edu/pub/moore/bulk-mailer/bulk-mailer.tar"`,
        "message/external-body",
        {
          "access-type": "URL",
          url: "ftp://cs.utk.edu/pub/moore/bulk-mailer/bulk-mailer.tar",
        },
      ],
      [
        `application/x-stuff; ` +
        `title*0*=us-ascii'en'This%20is%20even%20more%20; ` +
        `title*1*=%2A%2A%2Afun%2A%2A%2A%20; ` +
        `title*2="isn't it!"`,
        `application/x-stuff`,
        {
          title: "This is even more ***fun*** isn't it!",
        },
      ],
      [`attachment`, "attachment", undefined],
      [`ATTACHMENT`, "attachment", undefined],
      [`attachment; filename="foo.html"`, "attachment", {
        filename: "foo.html",
      }],
      [`attachment; filename="f\\oo.html"`, "attachment", {
        filename: "f\\oo.html",
      }],
      [`attachment; filename="Here's a semicolon;.html"`, "attachment", {
        filename: "Here's a semicolon;.html",
      }],
      [`attachment; filename="foo-%c3%a4-%e2%82%ac.html"`, "attachment", {
        filename: "foo-%c3%a4-%e2%82%ac.html",
      }],
      [
        `attachment; filename*=''foo-%c3%a4-%e2%82%ac.html`,
        "attachment",
        undefined,
      ],
      [`attachment; filename*=UTF-8''foo-a%cc%88.html`, "attachment", {
        filename: "foo-ä.html",
      }],
      [`attachment; filename*0="foo."; filename*1="html"`, "attachment", {
        filename: "foo.html",
      }],
      [`form-data; firstname="Брэд"; lastname="Фицпатрик"`, "form-data", {
        firstname: "Брэд",
        lastname: "Фицпатрик",
      }],
      [
        `form-data; name="file"; filename="C:\\dev\\go\\robots.txt"`,
        "form-data",
        { name: "file", filename: `C:\\dev\\go\\robots.txt` },
      ],
      [
        `form-data; name="file"; filename="C:\\新建文件夹\\中文第二次测试.mp4"`,
        "form-data",
        { name: "file", filename: `C:\\新建文件夹\\中文第二次测试.mp4` },
      ],
    ];

    for (const [fixture, mediaType, params] of fixtures) {
      assertEquals(parseMediaType(fixture), [mediaType, params]);
    }
  },
});

Deno.test({
  name: "parseMediaType() decodes reserved characters in an extended parameter",
  fn() {
    const params = { filename: "ä&b;c.txt" };
    assertEquals(
      parseMediaType("attachment; filename*=UTF-8''%C3%A4%26b%3Bc.txt"),
      ["attachment", params],
    );
    assertEquals(
      parseMediaType(formatMediaType("attachment", params)),
      ["attachment", params],
    );
  },
});

Deno.test({
  name: "parseMediaType() decodes UTF-8 bytes split across continuations",
  fn() {
    assertEquals(
      parseMediaType(
        "attachment; filename*0*=UTF-8''%E2%82; filename*1*=%AC%2F%3B%23",
      ),
      ["attachment", { filename: "€/;#" }],
    );
  },
});

Deno.test({
  name: "parseMediaType() leaves percent signs in unencoded continuations",
  fn() {
    assertEquals(
      parseMediaType(
        "attachment; filename*0*=UTF-8''a%26; filename*1=\"%41\"; filename*2*=%252F",
      ),
      ["attachment", { filename: "a&%41%2F" }],
    );
  },
});

Deno.test({
  name: "parseMediaType() skips encoded data with an unsupported charset",
  fn() {
    assertEquals(
      parseMediaType(
        "attachment; filename*0*=ISO-8859-1''%E9; filename*1=report.txt",
      ),
      ["attachment", { filename: "report.txt" }],
    );
  },
});

Deno.test({
  name: "parseMediaType() throws on invalid media type",
  fn() {
    const fixtures = [{ type: `form-data; foo`, invalid: "; foo" }, {
      type: `form-data; foo="bar"; baz`,
      invalid: "; baz",
    }] as const;
    for (const fixture of fixtures) {
      assertThrows(
        () => {
          parseMediaType(fixture.type);
        },
        TypeError,
        `Cannot parse media type: invalid parameter "${fixture.invalid}"`,
      );
    }
  },
});

Deno.test({
  name: "parseMediaType() throws on duplicate keys",
  fn() {
    const fixtures = [
      `form-data; foo="bar"; foo="baz"`,
    ] as const;
    for (const fixture of fixtures) {
      assertThrows(
        () => {
          parseMediaType(fixture);
        },
        TypeError,
        "Cannot parse media type: duplicate key",
      );
    }
  },
});
