import "server-only";

export function isSellerApplicationTestEnabled(
  environment: {
    NODE_ENV?: string;
    MANTICORE_SELLER_APPLICATION_TEST_UI?: string;
    MONGODB_URI?: string;
  },
): boolean {
  // Deliberately narrow: no general development
  // database or remote MongoDB is accepted.
  return (
    environment.NODE_ENV === "development" &&
    environment.MANTICORE_SELLER_APPLICATION_TEST_UI === "1" &&
    environment.MONGODB_URI ===
      "mongodb://127.0.0.1:27017/manticore_test?directConnection=true"
  );
}

export function isSellerApplicationTestOriginAllowed(
  configuredUrl: string | undefined,
  origin: string | null,
  fetchSite: string | null,
): boolean {
  if (!configuredUrl || !origin) return false;

  if (fetchSite === "cross-site") return false;

  try {
    const url = new URL(configuredUrl);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.pathname === "/" &&
      origin === url.origin
    );
  } catch {
    return false;
  }
}
