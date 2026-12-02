// Tudo que vem do formulário do site é digitado por qualquer pessoa,
// então troco os caracteres especiais antes de colocar na tela
const escapar = (texto) => {
    let div = document.createElement("div");
    div.textContent = texto || "";
    return div.innerHTML;
};

// Monta o link do WhatsApp do cliente só com os números.
// Se ele digitou sem o 55 do Brasil, eu coloco
const linkWhatsApp = (telefone) => {
    let numeros = telefone.replace(/\D/g, "");
    if (numeros.length <= 11) {
        numeros = "55" + numeros;
    }
    return "https://wa.me/" + numeros;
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
                <span class="pedido-data">${data}</span>
                <h2>${escapar(pedido.nome)}</h2>
                <a href="${linkWhatsApp(pedido.telefone)}" target="_blank" class="pedido-whatsapp">${escapar(pedido.telefone)}</a>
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
        mostrarPedidos(pedidos);
    } catch (erro) {
        // cai aqui quando o servidor está fora do ar
        console.error("Erro ao buscar os pedidos", erro);
        mensagem.innerHTML = "Não foi possível conectar ao servidor. Tente de novo em 1 minuto.";
    }
};
