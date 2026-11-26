// Configuração do frontend. Vazio = a API está na mesma origem (frontend e backend no mesmo servidor, como no modo único).
// Com o backend hospedado à parte, defina o endereço dele, sem barra final. Exemplos:
//   window.HOSPYTALK_API_URL = "http://localhost:3000";
//   window.HOSPYTALK_API_URL = "https://hospytalk-backend.onrender.com";
// Em produção este arquivo é gerado pelo build (scripts/build.js) a partir da variável API_URL; em desenvolvimento, pelo
// dev-server (scripts/dev-server.js). Não coloque segredos aqui: tudo neste arquivo é público.
window.HOSPYTALK_API_URL = "";
