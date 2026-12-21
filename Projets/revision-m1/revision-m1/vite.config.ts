import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Chemins relatifs : l’appli fonctionne aussi dans un sous-dossier ou en fichier unique
  base: "./",
  plugins: [react()],
  // Le contenu pédagogique (JSON) est volumineux : on relève le seuil d'alerte
  build: {
    chunkSizeWarningLimit: 4000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
