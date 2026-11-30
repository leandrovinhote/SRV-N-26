const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const db = new sqlite3.Database('estoque.db');
const porta = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        quantidade INTEGER NOT NULL CHECK(quantidade >= 0)
    )
`);

app.get('/produtos', (req, res) => {
    db.all('SELECT * FROM produtos ORDER BY id', (erro, produtos) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao consultar produtos' });
        }

        res.json(produtos);
    });
});

app.post('/produtos', (req, res) => {
    const { nome, quantidade } = req.body;

    if (typeof nome !== 'string' || !nome.trim() ||
        !Number.isInteger(quantidade) || quantidade < 0) {
        return res.status(400).json({ mensagem: 'Dados invalidos' });
    }

    db.run(
        'INSERT INTO produtos (nome, quantidade) VALUES (?, ?)',
        [nome.trim(), quantidade],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro ao cadastrar' });
            }

            res.json({ mensagem: 'Produto cadastrado' });
        }
    );
});

app.put('/entrada/:id', (req, res) => {
    const id = req.params.id;
    const quantidade = req.body.quantidade;

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        return res.status(400).json({ mensagem: 'Quantidade invalida' });
    }

    db.run(
        'UPDATE produtos SET quantidade = quantidade + ? WHERE id = ?',
        [quantidade, id],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro na entrada' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ mensagem: 'Produto nao encontrado' });
            }

            res.json({ mensagem: 'Entrada registrada' });
        }
    );
});

app.put('/saida/:id', (req, res) => {
    const id = req.params.id;
    const quantidade = req.body.quantidade;

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        return res.status(400).json({ mensagem: 'Quantidade invalida' });
    }

    db.run(
        'UPDATE produtos SET quantidade = quantidade - ? WHERE id = ? AND quantidade >= ?',
        [quantidade, id, quantidade],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro na saida' });
            }

            if (this.changes === 0) {
                return res.status(400).json({
                    mensagem: 'Estoque insuficiente ou produto inexistente'
                });
            }

            res.json({ mensagem: 'Saida registrada' });
        }
    );
});

app.listen(porta, '0.0.0.0', () => {
    console.log('Servidor rodando na porta ' + porta);
});