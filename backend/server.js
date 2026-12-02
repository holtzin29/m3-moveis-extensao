import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { MongoClient, ObjectId } from 'mongodb';
import dns from 'node:dns';

// No Windows o Node às vezes não consegue resolver o endereço "mongodb+srv"
// do Atlas pelo DNS da rede de casa (erro querySrv ECONNREFUSED).
// Usando o DNS do Google e da Cloudflare isso não acontece.
dns.setServers(['8.8.8.8', '1.1.1.1']);

const app = express();
app.use(cors({ origin: process.env.ORIGEM_FRONT }));
app.use(express.json());

const porta = process.env.PORT || 3000;

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db('r2moveis');
const projetos = db.collection('projetos');
const orcamentos = db.collection('orcamentos');

function limpar(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

app.get('/api', (req, res) => {
    res.status(200).send('API da R2 Móveis Planejados funcionando');
});

app.get('/projetos', async (req, res) => {
    try {
        const filtro = {};
        if (req.query.categoria) {
            filtro.categoria = req.query.categoria;
        }
        const lista = await projetos.find(filtro).sort({ ordem: 1 }).toArray();
        res.status(200).json(lista);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro no servidor' });
    }
});

app.get('/projetos/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ erro: 'Projeto não encontrado' });
        }
        const projeto = await projetos.findOne({ _id: new ObjectId(req.params.id) });
        if (!projeto) {
            return res.status(404).json({ erro: 'Projeto não encontrado' });
        }
        res.status(200).json(projeto);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro no servidor' });
    }
});

app.post('/orcamentos', async (req, res) => {
    try {
        const corpo = req.body || {};
        const pedido = {
            nome: limpar(corpo.nome),
            telefone: limpar(corpo.telefone),
            cidade: limpar(corpo.cidade),
            ambiente: limpar(corpo.ambiente),
            medidas: limpar(corpo.medidas),
            ideia: limpar(corpo.ideia)
        };
        if (!pedido.nome || !pedido.telefone) {
            return res.status(400).json({ erro: 'Nome e telefone são obrigatórios' });
        }
        pedido.criadoEm = new Date();
        const resultado = await orcamentos.insertOne(pedido);
        res.status(201).json({ _id: resultado.insertedId, ...pedido });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro no servidor' });
    }
});

app.get('/orcamentos', async (req, res) => {
    const senha = req.headers.senha;
    if (!process.env.ADMIN_SENHA || senha !== process.env.ADMIN_SENHA) {
        return res.status(401).json({ erro: 'Senha inválida' });
    }
    try {
        const lista = await orcamentos.find().sort({ criadoEm: -1 }).toArray();
        res.status(200).json(lista);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro no servidor' });
    }
});

// Apaga um pedido pela Área do marceneiro. Usa a mesma senha do GET /orcamentos
app.delete('/orcamentos/:id', async (req, res) => {
    const senha = req.headers.senha;
    if (!process.env.ADMIN_SENHA || senha !== process.env.ADMIN_SENHA) {
        return res.status(401).json({ erro: 'Senha inválida' });
    }
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ erro: 'Pedido não encontrado' });
        }
        const resultado = await orcamentos.deleteOne({ _id: new ObjectId(req.params.id) });
        if (resultado.deletedCount === 0) {
            return res.status(404).json({ erro: 'Pedido não encontrado' });
        }
        res.status(200).json({ mensagem: 'Pedido apagado' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro no servidor' });
    }
});

app.listen(porta, () => {
    console.log('Servidor escutando na porta ' + porta);
});
