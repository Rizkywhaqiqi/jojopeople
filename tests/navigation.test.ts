import { test } from "node:test";
import assert from "node:assert/strict";
import { navigation, services, isCurrentPage } from "../src/modules/people/navigation";
test("all services have unique routes",()=>{assert.equal(new Set(navigation.map(v=>v.href)).size,navigation.length);assert.equal(services.length,7);});
test("only matching navigation is active",()=>{assert.equal(isCurrentPage("/people/leave","/people"),false);assert.equal(isCurrentPage("/people/leave","/people/leave"),true);assert.equal(isCurrentPage("/people/leave-other","/people/leave"),false);assert.equal(isCurrentPage("/people","/people"),true);});
