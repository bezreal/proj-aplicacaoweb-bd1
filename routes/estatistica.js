const express = require('express');
const connection = require('../connection');
const router = express.Router();

router.get('/obrasConcluidas', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT COUNT(DISTINCT Obra.id) AS totalObrasConcluidas
            FROM Obra
            INNER JOIN historico_obra ON historico_obra.fk_Obra_id = Obra.id
            INNER JOIN situacao ON situacao.nome = historico_obra.fk_Situacao_nome
            WHERE historico_obra.data_inicio = (
                SELECT MAX(historico_recente.data_inicio)
                FROM historico_obra AS historico_recente
                WHERE historico_recente.fk_Obra_id = Obra.id
            )
            AND situacao.nome = 'Concluido';
        `);

        const totalObrasConcluidas = rows[0].totalObrasConcluidas;
        res.json({ totalObrasConcluidas });
    }
    catch (error) {
        console.error('Erro ao buscar total de obras concluídas:', error);
        res.status(500).json({ error: 'Erro ao buscar total de obras concluídas' });
    }
});

router.get('/mediaConclusaoObras', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                AVG(dias) AS media_dias,
                AVG(dias) / 365.25 AS media_anos
            FROM (
                SELECT
                    licitacao.fk_Obra_id,
                    DATEDIFF(conclusao.data_conclusao, licitacao.data_litigio) AS dias
                FROM (
                    SELECT fk_Obra_id, MIN(data_inicio) AS data_litigio
                    FROM historico_obra
                    WHERE fk_Situacao_nome = 'LICITAÇÃO INTERNA'
                    GROUP BY fk_Obra_id
                ) AS licitacao
                INNER JOIN (
                    SELECT fk_Obra_id, MAX(data_inicio) AS data_conclusao
                    FROM historico_obra
                    WHERE fk_Situacao_nome = 'CONCLUÍDO'
                    GROUP BY fk_Obra_id
                ) AS conclusao ON conclusao.fk_Obra_id = licitacao.fk_Obra_id
            ) AS tempo;
        `);

        res.json({ mediaAnos: rows[0].media_anos });
    }
    catch (error) {
        console.error('Erro ao buscar média de conclusão das obras:', error);
        res.status(500).json({ error: 'Erro ao buscar média de conclusão das obras' });
    }
});

router.get('/obrasSuspensas', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT COUNT(DISTINCT Obra.id) AS totalObrasSuspensas
            FROM Obra
            INNER JOIN historico_obra ON historico_obra.fk_Obra_id = Obra.id
            WHERE historico_obra.data_inicio = (
                SELECT MAX(historico_recente.data_inicio)
                FROM historico_obra AS historico_recente
                WHERE historico_recente.fk_Obra_id = Obra.id
            )
            AND historico_obra.fk_Situacao_nome = 'Suspenso';
        `);

        const totalObrasSuspensas = rows[0].totalObrasSuspensas;
        res.json({ totalObrasSuspensas });
    }
    catch (error) {
        console.error('Erro ao buscar total de obras suspensas:', error);
        res.status(500).json({ error: 'Erro ao buscar total de obras suspensas' });
    }
});

router.get('/investimentoPrevisto', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT SUM(valor_contrato) AS totalInvestimentoPrevisto
            FROM contrato;
        `);

        const totalInvestimentoPrevisto = rows[0].totalInvestimentoPrevisto;
        res.json({ totalInvestimentoPrevisto });
    }
    catch (error) {
        console.error('Erro ao buscar total de investimento previsto:', error);
        res.status(500).json({ error: 'Erro ao buscar total de investimento previsto' });
    }
});

router.get('/rankingEmpresas', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                Empresa.CNPJ AS cnpj,
                Empresa.nome AS empresa,
                contratos.qtd_contratos,
                obras.qtd_obras,
                contratos.valor_base_total,
                contratos.total_aditivos,
                obras.media_execucao_percentual
            FROM Empresa
            INNER JOIN (
                SELECT
                    fk_Empresa_CNPJ,
                    COUNT(DISTINCT siafe) AS qtd_contratos,
                    SUM(valor_contrato) AS valor_base_total,
                    SUM(valor_aditivo) AS total_aditivos
                FROM Contrato
                GROUP BY fk_Empresa_CNPJ
            ) AS contratos ON Empresa.CNPJ = contratos.fk_Empresa_CNPJ
            INNER JOIN (
                SELECT
                    Contrato.fk_Empresa_CNPJ,
                    COUNT(Obra.nome) AS qtd_obras,
                    ROUND(AVG(Obra.porcentagem_execucao), 2) AS media_execucao_percentual
                FROM Contrato
                INNER JOIN Obra ON Contrato.siafe = Obra.fk_Contrato_siafe
                GROUP BY Contrato.fk_Empresa_CNPJ
            ) AS obras ON Empresa.CNPJ = obras.fk_Empresa_CNPJ
            ORDER BY contratos.valor_base_total DESC;
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar ranking de empresas:', error);
        res.status(500).json({ error: 'Erro ao buscar ranking de empresas' });
    }
});

router.get('/contratosAcimaMedia', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                Contrato.siafe,
                DATE_FORMAT(Contrato.data_assinatura, '%d/%m/%Y') AS data_assinatura,
                Contrato.valor_contrato,
                Contrato.valor_aditivo,
                Empresa.nome AS empresa_responsavel
            FROM Contrato
            INNER JOIN Empresa ON Empresa.CNPJ = Contrato.fk_Empresa_CNPJ
            WHERE Contrato.valor_contrato > (
                SELECT AVG(valor_contrato) FROM Contrato
            )
            ORDER BY Contrato.valor_contrato
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar contratos acima da média:', error);
        res.status(500).json({ error: 'Erro ao buscar contratos acima da média' });
    }
});

router.get('/obrasPorArea', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                COALESCE(Obra.funcao, 'Não informado') AS area,
                COUNT(*) AS total_obras
            FROM Obra
            GROUP BY COALESCE(Obra.funcao, 'Não informado')
            ORDER BY total_obras DESC
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar quantidade de obras por área:', error);
        res.status(500).json({ error: 'Erro ao buscar quantidade de obras por área' });
    }
});

router.get('/investimentoPorMunicipio', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                Municipio.nome AS municipio,
                COUNT(Obra.nome) AS total_obras,
                COALESCE(SUM(
                    COALESCE(Contrato.valor_contrato, 0) +
                    COALESCE(Contrato.valor_aditivo, 0)
                ), 0) AS valor_total_investido
            FROM Municipio
            LEFT JOIN Obra ON Municipio.nome = Obra.fk_Municipio_nome
            LEFT JOIN Contrato ON Obra.fk_Contrato_siafe = Contrato.siafe
            GROUP BY Municipio.nome
            ORDER BY valor_total_investido DESC;
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar investimento por município:', error);
        res.status(500).json({ error: 'Erro ao buscar investimento por município' });
    }
});

router.get('/obrasPainelGeral', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                Obra.nome,
                Obra.funcao,
                Obra.porcentagem_execucao,
                Municipio.nome AS municipio,
                Contrato.siafe,
                (Contrato.valor_contrato + Contrato.valor_aditivo) AS valor_total,
                Empresa.nome AS empresa_responsavel
            FROM Obra
            INNER JOIN Municipio ON Obra.fk_Municipio_nome = Municipio.nome
            INNER JOIN Contrato ON Obra.fk_Contrato_siafe = Contrato.siafe
            INNER JOIN Empresa ON Contrato.fk_Empresa_CNPJ = Empresa.CNPJ
            ORDER BY Obra.porcentagem_execucao DESC;
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar painel geral de obras:', error);
        res.status(500).json({ error: 'Erro ao buscar painel geral de obras' });
    }
});

router.get('/situacaoAtualObras', async (req, res) => {
    try {
        const [rows] = await connection.promise().query(`
            SELECT
                Obra.nome,
                Obra.porcentagem_execucao,
                Situacao.nome AS status_atual,
                Situacao.descricao,
                h1.data_inicio,
                h1.data_fim
            FROM Obra
            INNER JOIN historico_obra AS h1 ON Obra.id = h1.fk_Obra_id
            INNER JOIN situacao AS Situacao ON h1.fk_Situacao_nome = Situacao.nome
            WHERE h1.data_inicio = (
                SELECT MAX(h2.data_inicio)
                FROM historico_obra AS h2
                WHERE h2.fk_Obra_id = Obra.id
            )
            ORDER BY h1.data_inicio;
        `);

        res.json(rows);
    }
    catch (error) {
        console.error('Erro ao buscar situação atual das obras:', error);
        res.status(500).json({ error: 'Erro ao buscar situação atual das obras' });
    }
});

module.exports = router;
