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

const enviarOrcamento = () => {
    let nome = document.getElementById("nome").value;
    let telefone = document.getElementById("telefone").value;
    let cidade = document.getElementById("cidade").value;
    let ambiente = document.getElementById("ambiente").value;
    let medidas = document.getElementById("medidas").value;
    let ideia = document.getElementById("ideia").value;

    if (nome === "") {
        alert("Preencha o seu nome para enviar a solicitação.");
        return;
    }

    if (telefone === "") {
        alert("Preencha o seu WhatsApp para a R2 conseguir falar com você.");
        return;
    }

    // Salva o pedido no banco para ele aparecer na área do marceneiro,
    // mesmo que o cliente desista de apertar enviar no WhatsApp.
    // Não espero a resposta: se o servidor estiver dormindo ou fora do ar,
    // o WhatsApp abre do mesmo jeito e o pedido não se perde.
    let pedido = {
        nome: nome,
        telefone: telefone,
        cidade: cidade,
        ambiente: ambiente,
        medidas: medidas,
        ideia: ideia
    };

    fetch(`${API_URL}/orcamentos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido)
    })
        .then(response => response.json())
        .then(data => console.log("Pedido salvo", data))
        .catch(erro => console.error("Erro ao salvar o pedido", erro));

    let mensagem = `Olá, R2! Meu nome é ${nome}.
WhatsApp: ${telefone}
Cidade: ${cidade}
Ambiente: ${ambiente}
Medidas aproximadas: ${medidas}
Ideia: ${ideia}`;

    let url = "https://wa.me/5547996823190?text=" + encodeURIComponent(mensagem);
    window.open(url);
};

const abrirMenu = () => {
    let menu = document.getElementById("menu");
    if (menu.className === "aberto") {
        menu.className = "";
    } else {
        menu.className = "aberto";
    }
};

const fecharMenu = () => {
    document.getElementById("menu").className = "";
};
