const express = require('express');
const connection = require('../connection');
const router = express.Router();

router.get('/obras', async (req, res) => {
    try{
        const [rows] = await connection.promise().query(`
            SELECT
                Obra.nome,
                Obra.funcao,
                Obra.porcentagem_execucao,
                Municipio.nome AS municipio,
                Contrato.siafe,
                (Contrato.valor_contrato + Contrato.valor_aditivo) AS valor_total,
                Empresa.Nome AS empresa_responsavel
            FROM Obra
            INNER JOIN Municipio ON fk_Municipio_nome = Municipio.nome
            INNER JOIN Contrato ON fk_Contrato_siafe = siafe
            INNER JOIN Empresa ON fk_Empresa_CNPJ = CNPJ
            ORDER BY porcentagem_execucao DESC
            LIMIT 10
        `);
        res.json(rows); 
    }
    catch (error) {
        console.error('Erro ao buscar dados:', error);
        res.status(500).json({ error: 'Erro ao buscar dados' });
    }
});


module.exports = router;