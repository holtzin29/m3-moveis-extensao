const avancarProjeto = () => {
    let lista = document.getElementById("listaProjetos");
    lista.scrollBy({ left: 380, behavior: "smooth" });
};

const voltarProjeto = () => {
    let lista = document.getElementById("listaProjetos");
    lista.scrollBy({ left: -380, behavior: "smooth" });
};

const filtrar = (categoria, botaoClicado) => {
    let filtros = document.querySelectorAll(".filtro");
    filtros.forEach(botao => {
        botao.className = "filtro";
    });
    botaoClicado.className = "filtro ativo";

    let cards = document.querySelectorAll(".projeto-card");
    cards.forEach(card => {
        if (categoria === "todos" || card.dataset.categoria === categoria) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
};
