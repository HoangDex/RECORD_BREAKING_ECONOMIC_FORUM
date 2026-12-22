/** @param {string} connectionString */
export function getPostgresSchema(connectionString) {
  return new URL(connectionString).searchParams.get("schema") || "public";
}

/**
 * @param {string} connectionString
 */
export function getPostgresConnectionOptions(connectionString) {
  const encodedCa = process.env.DATABASE_SSL_CA_BASE64?.trim();
  if (!encodedCa) return { connectionString };

  const url = new URL(connectionString);
  const fileOptions = ["sslrootcert", "sslcert", "sslkey"];
  if (fileOptions.some((option) => url.searchParams.has(option))) return { connectionString };

  // node-postgres replaces the SSL object when the URL contains SSL settings.
  url.searchParams.delete("ssl");
  url.searchParams.delete("sslmode");
  return {
    connectionString: url.href,
    ssl: {
      ca: Buffer.from(encodedCa, "base64").toString("utf8"),
      rejectUnauthorized: true,
    },
  };
}
