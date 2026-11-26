// Rotas públicas preservadas: /pesquisa/:slug, /login, /dashboard, /tv-wall e /blackboard.
// Dentro de /dashboard, as páginas internas usam #hash (ex.: /dashboard#ouvidoria) e o botão Voltar funciona.
const route = location.pathname;
if (route.startsWith("/pesquisa/")) patientSurvey();
else if (route === "/login") adLogin();
else if (route === "/dashboard") adRender();
else if (route === "/tv-wall" || route === "/blackboard") adTv();
else location = "/pesquisa/pronto-atendimento";
