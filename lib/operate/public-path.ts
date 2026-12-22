export function publicClientPath(companyName: string, token: string) {
  return companyName.trim().toLowerCase() === "colette" ? "/colette" : `/operate/d/${token}`;
}
