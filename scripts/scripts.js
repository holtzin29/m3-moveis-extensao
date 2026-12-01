const listaProjetos = document.querySelector('.projetos-lista');
const setaVoltar = document.getElementById('setaVoltar');
const setaAvancar = document.getElementById('setaAvancar');

setaAvancar.addEventListener('click', function () {
    listaProjetos.scrollBy({ left: 380, behavior: 'smooth' });
});

setaVoltar.addEventListener('click', function () {
    listaProjetos.scrollBy({ left: -380, behavior: 'smooth' });
});
