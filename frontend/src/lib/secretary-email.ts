import type { Category } from "@/data/categories";

export type SecretaryScope = "category" | "branch";

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const getScopeTerms = (
  scope: SecretaryScope,
  scopeValue: string,
  categories: Category[],
) => {
  if (scope === "branch") return [normalize(scopeValue)].filter(Boolean);

  const category = categories.find((item) => item.id === scopeValue);
  if (!category) return [];

  return [category.id, category.name]
    .flatMap((value) => value.split(/[^a-z0-9]+/i))
    .map(normalize)
    .filter((term) => term.length >= 3);
};

export const isValidSecretaryEmail = (
  email: string,
  scope: SecretaryScope,
  scopeValue: string,
  categories: Category[],
) => {
  const normalizedEmail = normalize(email);
  const scopeTerms = getScopeTerms(scope, scopeValue, categories);

  return normalizedEmail.includes("secretary") && scopeTerms.some((term) => normalizedEmail.includes(term));
};
