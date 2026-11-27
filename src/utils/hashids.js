// Codifica un ID numérico a una cadena URL-safe
export const encodeId = (id) =>
  btoa(String(id)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

// Decodifica la cadena de vuelta al ID numérico original
export const decodeId = (hash) => {
  try {
    const padded = hash.replace(/-/g, "+").replace(/_/g, "/");
    const restored = padded + "=".repeat((4 - (padded.length % 4)) % 4);
    return parseInt(atob(restored), 10);
  } catch {
    return null;
  }
};
