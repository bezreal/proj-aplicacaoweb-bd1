const express = require('express');
const connection = require('../connection');
const router = express.Router();

router.get('/obras', async (req, res) => {
    try{
        const [rows] = await connection.promise().query(`
            SELECT count(id) from obra;
        `);

        const totalObras = rows[0]['count(id)'];
        res.json({ totalObras });
    }
    catch (error) {
        console.error('Erro ao buscar total de obras:', error);
        res.status(500).json({ error: 'Erro ao buscar total de obras' });
    }
});

router.get('/municipios', async (req, res) => {
    try{
        const [rows] = await connection.promise().query(`
            SELECT count(nome) FROM municipio;
        `);

        const totalMunicipios = rows[0]['count(nome)'];
        res.json({ totalMunicipios });
    }
    catch (error) {
        console.error('Erro ao buscar total de municípios:', error);
        res.status(500).json({ error: 'Erro ao buscar total de municípios' });
    }
});

router.get('/investimento', async (req, res) => {
    try{
        const [rows] = await connection.promise().query(`
            SELECT SUM(valor_aditivo + valor_contrato) FROM contrato;
        `);

        const totalInvestimento = rows[0]['SUM(valor_aditivo + valor_contrato)'];
        res.json({ totalInvestimento });
    }
    catch (error) {
        console.error('Erro ao buscar total de investimento:', error);
        res.status(500).json({ error: 'Erro ao buscar total de investimento' });
    }
});

module.exports = router;