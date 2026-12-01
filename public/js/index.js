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

async function carregarAgregadosMunicipios() {
    try {
        const resposta = await fetch('/api/agregadosMunicipios');
        const agregados = await resposta.json();

        const ctx = document.getElementById('graficoMunicipios').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: agregados.municipios,
                datasets: [
                    {
                        label: 'Valor investido por município (R$)',
                        data: agregados.valorTotalInvestido,
                        yAxisID: 'yValor',
                        backgroundColor: 'rgba(54, 162, 235, 0.5)',
                    },
                    {
                        type: 'line',
                        label: 'Total de obras por município',
                        data: agregados.totalObras,
                        yAxisID: 'yTotal',
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    }
                ]
            },
            options: {
                scales: {
                    yValor: {
                        type: 'linear',
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Valor investido (R$)'
                        }
                    },
                    yTotal: {
                        type: 'linear',
                        position: 'right',
                        grid: {
                            drawOnChartArea: false,
                        },
                        title: {
                            display: true,
                            text: 'Total de obras'
                        }
                    }
                }
            }
        });
    }
    catch (error) {
        console.error('Erro ao buscar agregados por município:', error);
    }
}

carregarObras();
carregarAgregadosMunicipios();