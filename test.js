import Eoten from "./index.js";

import { describe, it } from "node:test";
import assert from "node:assert";
import { inspect } from 'node:util';

describe("Path operations", () => {

  it("should do basic path processing", (t) => {
    const chain = new Eoten();

    // Build a chain
    chain.api.v2.users({limit: 10}).posts.latest;

    // Get the chain as an array
    console.log(chain.toArray());
    // Output: ["api", "v2", {name: "users", options: {limit: 10}}, "posts", "latest"]
    const expected = ["api", "v2", {name: "users", options: {limit: 10}}, "posts", "latest"];

    assert.deepEqual(expected, chain.toArray(), "The arrays are not equal");


  });

});
