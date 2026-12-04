// Publicação no GitHub Pages: o site mora em /vantyx, então o build da web recebe esse caminho.
// No desenvolvimento local (sem EXPO_BASE_URL) nada muda.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}) },
});
