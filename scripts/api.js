// Endereço do back-end.
// No site publicado (GitHub Pages) usa a API do Render;
// rodando no PC com o Live Server usa o servidor local da porta 3000.
let API_URL = "http://127.0.0.1:3000";

if (location.hostname === "holtzin29.github.io") {
    API_URL = "https://r2-moveis-api.onrender.com";
}
