let obrasPainelGeral = [];

function adicionarCelula(linha, valor, classe) {
    const celula = document.createElement('td');
    celula.textContent = valor === null || valor === undefined || valor === '' ? '—' : valor;
    if (classe) celula.className = classe;
    linha.appendChild(celula);
}

function mostrarVazio(tabela, colunas, mensagem) {
    const linha = document.createElement('tr');
    const celula = document.createElement('td');
    celula.colSpan = colunas;
    celula.className = 'vazio';
    celula.textContent = mensagem;
    linha.appendChild(celula);
    tabela.appendChild(linha);
}

function formatarData(valor) {
    if (!valor) return '—';
    const [ano, mes, dia] = String(valor).slice(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
}

function renderizarPainelGeral() {
    const tabela = document.getElementById('tabela-painel');
    const contagem = document.getElementById('contagem-painel');
    const funcao = document.getElementById('filtro-funcao').value.trim().toLocaleLowerCase('pt-BR');
    const municipio = document.getElementById('filtro-municipio').value.trim().toLocaleLowerCase('pt-BR');
    const siafe = document.getElementById('filtro-siafe').value.trim().toLocaleLowerCase('pt-BR');

    const obrasFiltradas = obrasPainelGeral.filter((obra) =>
        String(obra.funcao || '').toLocaleLowerCase('pt-BR').includes(funcao) &&
        String(obra.municipio || '').toLocaleLowerCase('pt-BR').includes(municipio) &&
        String(obra.siafe || '').toLocaleLowerCase('pt-BR').includes(siafe)
    );

    tabela.textContent = '';
    contagem.textContent = `${obrasFiltradas.length} de ${obrasPainelGeral.length} obras`;
    if (obrasFiltradas.length === 0) return mostrarVazio(tabela, 7, 'Nenhuma obra encontrada.');

    obrasFiltradas.forEach((obra) => {
        const linha = document.createElement('tr');
        adicionarCelula(linha, obra.nome, 'td-obra');
        adicionarCelula(linha, obra.funcao);
        adicionarCelula(linha, obra.porcentagem_execucao == null ? '—' : `${obra.porcentagem_execucao}%`, 'num');
        adicionarCelula(linha, obra.municipio);
        adicionarCelula(linha, obra.siafe, 'td-id');
        const valorTotal = obra.valor_total == null
            ? '—'
            : Number(obra.valor_total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        adicionarCelula(linha, valorTotal, 'num');
        adicionarCelula(linha, obra.empresa_responsavel);
        tabela.appendChild(linha);
    });
}

async function carregarPainelGeral() {
    const contagem = document.getElementById('contagem-painel');

    try {
        const resposta = await fetch('/api/obrasPainelGeral');
        if (!resposta.ok) throw new Error('Não foi possível carregar as obras.');
        obrasPainelGeral = await resposta.json();
        renderizarPainelGeral();
    } catch (erro) {
        contagem.textContent = erro.message;
    }
}

async function carregarSituacaoAtual() {
    const tabela = document.getElementById('tabela-situacao');
    const contagem = document.getElementById('contagem-situacao');

    try {
        const resposta = await fetch('/api/situacaoAtualObras');
        if (!resposta.ok) throw new Error('Não foi possível carregar as situações.');
        const obras = await resposta.json();

        contagem.textContent = `${obras.length} obras encontradas`;
        if (obras.length === 0) return mostrarVazio(tabela, 6, 'Nenhuma situação encontrada.');

        obras.forEach((obra) => {
            const linha = document.createElement('tr');
            adicionarCelula(linha, obra.nome, 'td-obra');
            adicionarCelula(linha, obra.porcentagem_execucao == null ? '—' : `${obra.porcentagem_execucao}%`, 'num');
            adicionarCelula(linha, obra.status_atual);
            adicionarCelula(linha, obra.descricao);
            adicionarCelula(linha, formatarData(obra.data_inicio), 'num');
            adicionarCelula(linha, formatarData(obra.data_fim), 'num');
            tabela.appendChild(linha);
        });
    } catch (erro) {
        contagem.textContent = erro.message;
    }
}

['filtro-funcao', 'filtro-municipio', 'filtro-siafe'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderizarPainelGeral);
});

carregarPainelGeral();
carregarSituacaoAtual();
