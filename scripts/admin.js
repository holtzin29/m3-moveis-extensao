// Guardo a senha depois que ela der certo, para usar de novo na hora de apagar
let senhaCerta = "";

// Tudo que vem do formulário do site é digitado por qualquer pessoa,
// então troco os caracteres especiais antes de colocar na tela
const escapar = (texto) => {
    let div = document.createElement("div");
    div.textContent = texto || "";
    return div.innerHTML;
};

// Monta o link do WhatsApp do cliente só com os números.
// Se ele digitou sem o 55 do Brasil, eu coloco.
// A conversa já abre com uma mensagem pronta, que o Reginaldo pode mudar antes de enviar
const linkWhatsApp = (pedido) => {
    let numeros = pedido.telefone.replace(/\D/g, "");
    if (numeros.length <= 11) {
        numeros = "55" + numeros;
    }

    // só o primeiro nome, fica mais natural na conversa
    let primeiroNome = pedido.nome.trim().split(" ")[0];

    // monta o "para cozinha, em Itajaí" só com o que o cliente preencheu
    let detalhes = "";
    if (pedido.ambiente && pedido.ambiente !== "Outro") {
        detalhes += " para " + pedido.ambiente.charAt(0).toLowerCase() + pedido.ambiente.slice(1);
    }
    if (pedido.cidade) {
        detalhes += ", em " + pedido.cidade.trim();
    }

    let mensagem = `Olá, ${primeiroNome}! Tudo bem? Aqui é o Reginaldo, da R2 Móveis Planejados.
Recebi seu pedido de orçamento pelo site${detalhes}. Obrigado pelo contato!
Para eu preparar o orçamento, podemos combinar um horário para conversar ou agendar uma visita para tirar as medidas?`;

    return "https://wa.me/" + numeros + "?text=" + encodeURIComponent(mensagem);
};

const mostrarPedidos = (pedidos) => {
    document.getElementById("caixaSenha").style.display = "none";
    document.getElementById("areaPedidos").style.display = "block";

    let total = document.getElementById("totalPedidos");
    if (pedidos.length === 1) {
        total.innerHTML = "1 pedido recebido pelo site.";
    } else {
        total.innerHTML = pedidos.length + " pedidos recebidos pelo site.";
    }

    let lista = document.getElementById("listaPedidos");
    lista.innerHTML = "";

    pedidos.forEach(pedido => {
        let data = new Date(pedido.criadoEm).toLocaleString("pt-BR");

        lista.innerHTML += `
            <article class="pedido-card">
                <button type="button" class="botao-apagar" onclick="apagarPedido('${pedido._id}')" title="Apagar pedido" aria-label="Apagar pedido">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M8 6V4h8v2"></path>
                        <path d="M19 6l-1 14H6L5 6"></path>
                        <path d="M10 11v6"></path>
                        <path d="M14 11v6"></path>
                    </svg>
                </button>
                <span class="pedido-data">${data}</span>
                <h2>${escapar(pedido.nome)}</h2>
                <a href="${linkWhatsApp(pedido)}" target="_blank" class="pedido-whatsapp">${escapar(pedido.telefone)}</a>
                <p><strong>Cidade:</strong> ${escapar(pedido.cidade)}</p>
                <p><strong>Ambiente:</strong> ${escapar(pedido.ambiente)}</p>
                <p><strong>Medidas:</strong> ${escapar(pedido.medidas)}</p>
                <p><strong>Ideia:</strong> ${escapar(pedido.ideia)}</p>
            </article>
        `;
    });
};

const entrar = async () => {
    let senha = document.getElementById("senha").value;
    let mensagem = document.getElementById("mensagemErro");
    mensagem.innerHTML = "";

    if (senha === "") {
        mensagem.innerHTML = "Digite a senha.";
        return;
    }

    try {
        // a senha vai no cabeçalho, igual o back do Thiago espera
        const response = await fetch(`${API_URL}/orcamentos`, {
            headers: { senha: senha }
        });

        if (response.status === 401) {
            mensagem.innerHTML = "Senha incorreta.";
            return;
        }

        const pedidos = await response.json();
        senhaCerta = senha;
        mostrarPedidos(pedidos);
    } catch (erro) {
        // cai aqui quando o servidor está fora do ar
        console.error("Erro ao buscar os pedidos", erro);
        mensagem.innerHTML = "Não foi possível conectar ao servidor. Tente de novo em 1 minuto.";
    }
};

// Busca a lista de novo, já com a senha que deu certo no Entrar
const atualizarPedidos = async () => {
    const response = await fetch(`${API_URL}/orcamentos`, {
        headers: { senha: senhaCerta }
    });
    const pedidos = await response.json();
    mostrarPedidos(pedidos);
};

const apagarPedido = async (id) => {
    // pergunta antes, porque depois de apagado não tem como voltar
    if (!confirm("Apagar este pedido? Não dá para desfazer.")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orcamentos/${id}`, {
            method: "DELETE",
            headers: { senha: senhaCerta }
        });

        if (!response.ok) {
            alert("Não foi possível apagar o pedido.");
            return;
        }

        atualizarPedidos();
    } catch (erro) {
        console.error("Erro ao apagar o pedido", erro);
        alert("Não foi possível conectar ao servidor. Tente de novo em 1 minuto.");
    }
};
