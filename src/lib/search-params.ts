export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// The first value of a query parameter, if it was given.
export async function firstParam(searchParams: SearchParams, name: string) {
  const value = (await searchParams)[name];
  return Array.isArray(value) ? value[0] : value;
}
