import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {projects} from "./src/data/portfolio.js";

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: [
    'index.html','about.html','projects.html','skills.html','contact.html',
    ...projects.map(project => 'projects/'+project.id+'.html')
  ] } }
});
