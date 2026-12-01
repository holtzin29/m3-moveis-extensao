import express from 'express';

const app = express();
app.use(express.json());

const porta = process.env.PORT || 3000;

app.get('/api', (req, res) => {
    res.status(200).send('API da R2 Móveis Planejados funcionando');
});

app.listen(porta, () => {
    console.log('Servidor escutando na porta ' + porta);
});
