import { beforeAll, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";

// Live schema regression checks; fetch only access rules, never account records.
let rules: {
  anon_select: boolean;
  authenticated_select: boolean;
  policy_count: number;
  policy: string;
  author_definition: string;
};

beforeAll(() => {
  const query = `SELECT json_build_object(
    'anon_select', has_table_privilege('anon','public.profiles','SELECT'),
    'authenticated_select', has_table_privilege('authenticated','public.profiles','SELECT'),
    'policy_count', (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND cmd IN ('SELECT','ALL')),
    'policy', (SELECT qual FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND cmd='SELECT'),
    'author_definition', pg_get_functiondef('public.author_profile(uuid)'::regprocedure)
  ) AS checks`;
  const output = execFileSync("lovable", ["supabase", "query", query, "--json"], { encoding: "utf8" });
  rules = JSON.parse(output).rows[0].checks;
});

test("anonymous readers cannot select private profile emails", () => {
  expect(rules.anon_select).toBe(false);
});

test("only owners and staff can read private profiles", () => {
  expect(rules.authenticated_select).toBe(true);
  expect(rules.policy_count).toBe(1);
  expect(rules.policy).toBe("((auth.uid() = id) OR is_staff(auth.uid()))");
});

test("public author details do not return or derive names from emails", () => {
  const returnFields = rules.author_definition.split("LANGUAGE")[0];
  expect(returnFields).toContain("username text");
  expect(returnFields).not.toMatch(/\bemail\b/i);
  expect(rules.author_definition).not.toContain("p.email");
});