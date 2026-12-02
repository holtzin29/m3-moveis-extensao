// Script do banco: cria a coleção "projetos" com os 13 projetos do site
// e garante que a coleção "orcamentos" exista.
// Rodar com: npm run seed
import 'dotenv/config';
import { MongoClient } from 'mongodb';
import dns from 'node:dns';

// No Windows o Node às vezes não consegue resolver o endereço "mongodb+srv"
// do Atlas pelo DNS da rede de casa (erro querySrv ECONNREFUSED).
// Usando o DNS do Google e da Cloudflare isso não acontece.
dns.setServers(['8.8.8.8', '1.1.1.1']);

const projetos = [
    { nome: 'Painel de TV com nichos', categoria: 'sala', rotulo: 'Sala', imagem: 'imagem/imagens/painel-tv-nichos.jpeg', alt: 'Painel de TV com LED e nichos de madeira' },
    { nome: 'Cozinha com ilha', categoria: 'cozinha', rotulo: 'Cozinha', imagem: 'imagem/imagens/cozinha-com-ilha.jpeg', alt: 'Cozinha com ilha e coifa suspensa' },
    { nome: 'Mesa e lustre', categoria: 'escritorio', rotulo: 'Escritório', imagem: 'imagem/imagens/mesa-e-lustre.jpeg', alt: 'Mesa com lustre e estante com detalhes dourados' },
    { nome: 'Adega com portas de vidro', categoria: 'bar', rotulo: 'Bar', imagem: 'imagem/imagens/adega-portas-de-vidro.jpeg', alt: 'Adega com portas de vidro e prateleiras iluminadas' },
    { nome: 'Cozinha azul e branca', categoria: 'cozinha', rotulo: 'Cozinha', imagem: 'imagem/imagens/cozinha-azul-e-branca.jpeg', alt: 'Cozinha planejada em azul-marinho e branco' },
    { nome: 'Painel de TV com LED', categoria: 'sala', rotulo: 'Sala', imagem: 'imagem/imagens/sala-painel-tv-marrom.jpeg', alt: 'Painel de TV marrom com iluminação embutida' },
    { nome: 'Sala de jantar', categoria: 'sala', rotulo: 'Sala', imagem: 'imagem/imagens/sala-de-jantar-lustre.jpeg', alt: 'Sala de jantar com mesa de vidro e lustre de cristal' },
    { nome: 'Aparador com banquetas', categoria: 'sala', rotulo: 'Sala', imagem: 'imagem/imagens/sala-aparador-com-banquetas.jpeg', alt: 'Aparador atrás do sofá com banquetas' },
    { nome: 'Estante iluminada', categoria: 'escritorio', rotulo: 'Escritório', imagem: 'imagem/imagens/escritorio-estante-iluminada.jpeg', alt: 'Estante de madeira com prateleiras iluminadas' },
    { nome: 'Guarda-roupa de correr', categoria: 'quarto', rotulo: 'Quarto', imagem: 'imagem/imagens/guarda-roupa-portas-de-correr.jpeg', alt: 'Guarda-roupa com portas de correr em madeira' },
    { nome: 'Cabeceira e criados', categoria: 'quarto', rotulo: 'Quarto', imagem: 'imagem/imagens/quarto-cabeceira-e-criados.jpeg', alt: 'Cabeceira com criados-mudos suspensos' },
    { nome: 'Vitrine de loja de chocolates', categoria: 'comercial', rotulo: 'Comercial', imagem: 'imagem/imagens/loja-de-mare.jpeg', alt: 'Vitrine de vidro de uma loja de chocolates' },
    { nome: 'Clínica veterinária', categoria: 'comercial', rotulo: 'Comercial', imagem: 'imagem/imagens/clinica-la-pet-recepcao.jpeg', alt: 'Recepção de clínica veterinária com painel ripado' }
].map((projeto, indice) => ({ ...projeto, ordem: indice + 1 }));

const client = new MongoClient(process.env.MONGODB_URI);

try {
    await client.connect();
    const db = client.db('r2moveis');

    await db.collection('projetos').deleteMany({});
    const resultado = await db.collection('projetos').insertMany(projetos);
    console.log(resultado.insertedCount + ' projetos inseridos');

    const colecoes = await db.listCollections({ name: 'orcamentos' }).toArray();
    if (colecoes.length === 0) {
        await db.createCollection('orcamentos');
        console.log('Coleção orcamentos criada');
    }
} catch (erro) {
    console.error('Erro ao popular o banco:', erro.message);
    process.exitCode = 1;
} finally {
    await client.close();
}
