const formulario = document.getElementById('formProduto');
const lista = document.getElementById('listaProdutos');

async function carregarProdutos() {
    try {
        const resposta = await fetch('/produtos');

        if (!resposta.ok) {
            throw new Error('Erro ao consultar produtos');
        }

        const produtos = await resposta.json();

        lista.innerHTML = '';

        produtos.forEach(produto => {
            const linha = document.createElement('tr');

            const id = linha.insertCell();
            id.textContent = produto.id;

            const nome = linha.insertCell();
            nome.textContent = produto.nome;

            const quantidade = linha.insertCell();
            quantidade.textContent = produto.quantidade;

            const acoes = linha.insertCell();

            const entrada = document.createElement('button');
            entrada.textContent = 'Entrada';
            entrada.className = 'entrada';
            entrada.onclick = () => movimentar(produto.id, 'entrada');

            const saida = document.createElement('button');
            saida.textContent = 'Saida';
            saida.className = 'saida';
            saida.onclick = () => movimentar(produto.id, 'saida');

            acoes.append(entrada, saida);
            lista.appendChild(linha);
        });

    } catch (erro) {
        alert('Erro ao carregar produtos');
    }
}

formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById('nome').value;
    const quantidade = Number(
        document.getElementById('quantidade').value
    );

    try {
        const resposta = await fetch('/produtos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nome, quantidade })
        });

        const dados = await resposta.json();

        alert(dados.mensagem);

        if (resposta.ok) {
            formulario.reset();
            carregarProdutos();
        }

    } catch (erro) {
        alert('Erro ao cadastrar produto');
    }
});

async function movimentar(id, tipo) {
    const valor = prompt('Informe a quantidade:');

    if (valor === null) {
        return;
    }

    const quantidade = Number(valor);

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert('Informe uma quantidade valida');
        return;
    }

    try {
        const resposta = await fetch('/' + tipo + '/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantidade })
        });

        const dados = await resposta.json();

        alert(dados.mensagem);
        carregarProdutos();

    } catch (erro) {
        alert('Erro ao movimentar estoque');
    }
}

carregarProdutos();