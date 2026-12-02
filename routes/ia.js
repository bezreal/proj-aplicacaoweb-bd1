require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');
const { GoogleGenAI } = require('@google/genai');

const router = express.Router();
const banco = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_AI_USER,
    password: process.env.DB_AI_PASSWORD,
    database: process.env.DB_NAME || 'obras_rj',
    multipleStatements: false,
    allowPublicKeyRetrieval: true
});

async function perguntarGemini(texto) {
    const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const resposta = await gemini.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: texto,
        store: false
    });

    return resposta.output_text.trim();
}

router.post('/perguntar', async (req, res) => {
    const pergunta = req.body && req.body.pergunta;

    if (!pergunta || !pergunta.trim()) {
        return res.status(400).json({ error: 'Digite uma pergunta.' });
    }

    if (!process.env.GEMINI_API_KEY || !process.env.DB_AI_USER || !process.env.DB_AI_PASSWORD) {
        return res.status(503).json({ error: 'Configure a Gemini e o usuário MySQL de leitura no .env.' });
    }

    try {
        const promptConsulta = `Gere somente um SELECT MySQL sobre obras do RJ.
Tabelas: obra(id,nome,Funcao,porcentagem_execucao,descricao,fk_Municipio_nome,fk_Contrato_siafe);
municipio(nome,codigo_ibge); contrato(siafe,data_assinatura,valor_contrato,valor_aditivo,fk_Empresa_CNPJ);
empresa(CNPJ,Nome); historico_obra(fk_Situacao_nome,fk_Obra_id,data_inicio,data_fim); situacao(nome,descricao).
Junções: obra.fk_Municipio_nome=municipio.nome; obra.fk_Contrato_siafe=contrato.siafe;
contrato.fk_Empresa_CNPJ=empresa.CNPJ; historico_obra.fk_Obra_id=obra.id;
historico_obra.fk_Situacao_nome=situacao.nome.
Para contar obras concluídas, considere somente o status mais recente de cada obra
(MAX(historico_obra.data_inicio) por obra), filtre situacao.nome='Concluido' (status
exibido como CONCLUÍDO) e conte COUNT(DISTINCT obra.id). Não use porcentagem_execucao
como substituto do status.
Use LIMIT 50 para listas.
Pergunta: ${pergunta}`;

        const consulta = (await perguntarGemini(promptConsulta))
            .replace(/```(?:sql)?|```/gi, '')
            .trim()
            .replace(/;$/, '');

        if (!consulta.toUpperCase().startsWith('SELECT')) {
            return res.status(502).json({ error: 'A Gemini não retornou uma consulta SELECT.' });
        }

        const [dados] = await banco.query(consulta);
        const promptResposta = `Responda em português simples usando somente estes dados. Não invente informações.
Se a lista estiver vazia, diga que não encontrou registros.
Repita os números exatamente como aparecem nos dados; não recalcule nem altere valores.
Pergunta: ${pergunta}
Dados: ${JSON.stringify(dados)}`;

        const resposta = await perguntarGemini(promptResposta);
        return res.json({ resposta });
    } catch (error) {
        console.error('Erro na consulta do assistente:', error.message);
        return res.status(500).json({ error: 'Não foi possível responder agora. Tente novamente.' });
    }
});

module.exports = router;
