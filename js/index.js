const tabelaObras = document.getElementById('tabela-obras');

async function carregarObras() {
    try {
        const resposta = await fetch('/api/obras');

        if (!resposta.ok) {
            console.log('Erro ao buscar dados da API', resposta.error); 
            return;
        }   

        const obras = await resposta.json();
        exibirObras(obras);
    }
    catch (error) {
        console.error('Erro ao buscar dados da API:', error);
    }
}

async function exibirObras(obras) {
    tabelaObras.innerHTML = '';
    obras.forEach(obra => {
        const linha = document.createElement('tr');
        linha.innerHTML = `
            <td>${obra.nome}</td>
            <td>${obra.funcao}</td>
            <td>${obra.porcentagem_execucao}%</td>
            <td>${obra.municipio}</td>
            <td>${obra.siafe}</td>
            <td>${obra.valor_total}</td>
            <td>${obra.empresa_responsavel}</td>
        `;
        tabelaObras.appendChild(linha);
    });
};


carregarObras();