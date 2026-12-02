async function carregarEstatisticas() {
    try {
        const [resObrasConcluidas, resMediaConclusao, resObrasSuspensas, resInvestimentoPrevisto] = await Promise.all([
            fetch('/api/obrasConcluidas'),
            fetch('/api/mediaConclusaoObras'),
            fetch('/api/obrasSuspensas'),
            fetch('/api/investimentoPrevisto')
        ]);

        if (
            !resObrasConcluidas.ok ||
            !resMediaConclusao.ok ||
            !resObrasSuspensas.ok ||
            !resInvestimentoPrevisto.ok
        ) {
            throw new Error('Erro ao buscar dados das estatísticas');
        }

        const [
            obrasConcluidasResponse,
            mediaConclusaoResponse,
            obrasSuspensasResponse,
            investimentoPrevistoResponse
        ] = await Promise.all([
            resObrasConcluidas.json(),
            resMediaConclusao.json(),
            resObrasSuspensas.json(),
            resInvestimentoPrevisto.json()
        ]);

        document.getElementById('kpi-concluidas').textContent =
            Number(obrasConcluidasResponse.totalObrasConcluidas).toLocaleString('pt-BR');
        document.getElementById('kpi-media-anos').textContent =
            mediaConclusaoResponse.mediaAnos == null
                ? '—'
                : `${Number(mediaConclusaoResponse.mediaAnos).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} anos`;
        document.getElementById('kpi-paralisadas').textContent =
            Number(obrasSuspensasResponse.totalObrasSuspensas).toLocaleString('pt-BR');
        document.getElementById('kpi-investimento').textContent =
            Number(investimentoPrevistoResponse.totalInvestimentoPrevisto).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
                notation: 'compact',
                compactDisplay: 'short',
                maximumFractionDigits: 1
            });
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        document.querySelectorAll('.kpi-valor').forEach(elemento => {
            elemento.textContent = 'Indisponível';
        });
    }
}

async function carregarGraficoMunicipios() {
    try {
        //faz o fetch para receber os dados dos municípios
        const resposta = await fetch('/api/investimentoPorMunicipio');

        //verifica se a resposta chegou corretamente
        if (!resposta.ok) {
            throw new Error('Erro ao buscar o ranking de municípios');
        }

        const municipios = await resposta.json();

        //separa os dados que serão usados no gráfico
        const nomesMunicipios = [];
        const totalObras = [];
        const valoresInvestidos = [];

        for (const municipio of municipios) {
            nomesMunicipios.push(municipio.municipio);
            totalObras.push(Number(municipio.total_obras));
            valoresInvestidos.push(Number(municipio.valor_total_investido));
        }

        //recupera o canvas do HTML
        const canvas = document.getElementById('grafico-municipios');
        const contexto = canvas.getContext('2d');

        //cria o gráfico de investimento por município
        new Chart(contexto, {
            type: 'bar',
            data: {
                labels: nomesMunicipios,
                datasets: [{
                    label: 'Investimento total',
                    data: valoresInvestidos,
                    backgroundColor: 'rgba(0, 114, 188, 0.65)',
                    borderColor: 'rgba(0, 114, 188, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function (item) {
                                return 'Investimento: ' + Number(item.raw).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL'
                                });
                            },
                            afterBody: function (itens) {
                                const indice = itens[0].dataIndex;
                                return 'Obras: ' + totalObras[indice];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Investimento total (R$)'
                        },
                        ticks: {
                            callback: function (valor) {
                                return Number(valor).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                    maximumFractionDigits: 0
                                });
                            }
                        }
                    },
                    y: {
                        reverse: true
                    }
                }
            }
        });
    } catch (error) {
        console.error('Erro ao carregar ranking de municípios:', error);
    }
}

async function carregarGraficoArea() {
    try {
        //faz o fetch para receber os dados que vieram da rota
        const resposta = await fetch('/api/obrasPorArea');

        //verifica se a resposta chegou corretamente
        if (!resposta.ok) {
            throw new Error('Erro ao buscar quantidade de obras por área');
        }

        const areas = await resposta.json();

        //separa os dados que serão usados no gráfico
        const nomesAreas = [];
        const totalObras = [];

        for (const area of areas) {
            nomesAreas.push(area.area);
            totalObras.push(Number(area.total_obras));
        }

        //recupera o canvas do HTML
        const canvas = document.getElementById('grafico-area');
        const contexto = canvas.getContext('2d');

        //cria o gráfico da quantidade de obras por função
        new Chart(contexto, {
            type: 'bar',
            data: {
                labels: nomesAreas,
                datasets: [{
                    label: 'Quantidade de obras',
                    data: totalObras,
                    backgroundColor: 'rgba(0, 114, 188, 0.65)',
                    borderColor: 'rgba(0, 114, 188, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Quantidade de obras'
                        },
                        ticks: {
                            precision: 0
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Função/área da obra'
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Erro ao carregar obras por função/área:', error);
    }
}

async function carregarGraficoEmpresas() {
    try {
        //faz o fetch para receber os dados que vieram da rota
        const resposta = await fetch('/api/rankingEmpresas');

        //verifica se a resposta chegou corretamente
        if (!resposta.ok) {
            throw new Error('Erro ao buscar dados do ranking de empresas');
        }

        const empresas = await resposta.json();

        //separa os dados que serão usados no gráfico
        const nomesEmpresas = [];
        const valoresBase = [];
        const totalAditivos = [];
        const mediaExecucao = [];
        const quantidadeContratos = [];
        const quantidadeObras = [];

        for (const empresa of empresas) {
            nomesEmpresas.push(empresa.empresa);
            valoresBase.push(Number(empresa.valor_base_total));
            totalAditivos.push(Number(empresa.total_aditivos));
            mediaExecucao.push(Number(empresa.media_execucao_percentual));
            quantidadeContratos.push(Number(empresa.qtd_contratos));
            quantidadeObras.push(Number(empresa.qtd_obras));
        }

        //recupera o canvas do HTML
        const canvas = document.getElementById('grafico-empresas');
        const contexto = canvas.getContext('2d');

        //cria o gráfico com os valores e a média de execução
        new Chart(contexto, {
            type: 'bar',
            data: {
                labels: nomesEmpresas,
                datasets: [
                    {
                        type: 'bar',
                        label: 'Valor base dos contratos (R$)',
                        data: valoresBase,
                        xAxisID: 'xValores',
                        yAxisID: 'yEmpresas',
                        backgroundColor: 'rgba(0, 114, 188, 0.65)',
                        stack: 'valores'
                    },
                    {
                        type: 'bar',
                        label: 'Total de aditivos (R$)',
                        data: totalAditivos,
                        xAxisID: 'xValores',
                        yAxisID: 'yEmpresas',
                        backgroundColor: 'rgba(0, 160, 130, 0.65)',
                        stack: 'valores'
                    },
                    {
                        type: 'line',
                        label: 'Média de execução (%)',
                        data: mediaExecucao,
                        xAxisID: 'xExecucao',
                        yAxisID: 'yEmpresas',
                        borderColor: 'rgba(214, 69, 80, 1)',
                        backgroundColor: 'rgba(214, 69, 80, 0.2)',
                        pointBackgroundColor: 'rgba(214, 69, 80, 1)',
                        tension: 0.2
                    }
                ]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            afterBody: function (itens) {
                                const indice = itens[0].dataIndex;
                                return [
                                    'Contratos: ' + quantidadeContratos[indice],
                                    'Obras: ' + quantidadeObras[indice]
                                ];
                            }
                        }
                    }
                },
                scales: {
                    xValores: {
                        type: 'linear',
                        position: 'bottom',
                        stacked: true,
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Valores dos contratos (R$)'
                        },
                        ticks: {
                            callback: function (valor) {
                                return Number(valor).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                    maximumFractionDigits: 0
                                });
                            }
                        }
                    },
                    xExecucao: {
                        type: 'linear',
                        position: 'top',
                        min: 0,
                        max: 100,
                        grid: {
                            drawOnChartArea: false
                        },
                        title: {
                            display: true,
                            text: 'Média de execução (%)'
                        }
                    },
                    yEmpresas: {
                        type: 'category',
                        position: 'left',
                        stacked: true
                    }
                }
            }
        });
    } catch (error) {
        console.error('Erro ao carregar ranking de empresas:', error);
    }
}

async function carregarGraficoContratos() {
    try {
        //faz o fetch para receber os dados que vieram da rota
        const resposta = await fetch('/api/contratosAcimaMedia');

        //verifica se a resposta chegou corretamente
        if (!resposta.ok) {
            throw new Error('Erro ao buscar contratos acima da média');
        }

        const contratos = await resposta.json();

        //separa os dados que serão usados no gráfico
        const numerosContratos = [];
        const valoresIniciais = [];
        const valoresAditivos = [];

        for (const contrato of contratos) {
            numerosContratos.push(contrato.siafe);
            valoresIniciais.push(Number(contrato.valor_contrato));
            valoresAditivos.push(Number(contrato.valor_aditivo));
        }

        //recupera o canvas do HTML
        const canvas = document.getElementById('grafico-contratos');
        const contexto = canvas.getContext('2d');

        //cria o gráfico para comparar o valor inicial e os aditivos
        new Chart(contexto, {
            type: 'bar',
            data: {
                labels: numerosContratos,
                datasets: [
                    {
                        label: 'Valor inicial (R$)',
                        data: valoresIniciais,
                        backgroundColor: 'rgba(0, 114, 188, 0.65)'
                    },
                    {
                        label: 'Valor de aditivos (R$)',
                        data: valoresAditivos,
                        backgroundColor: 'rgba(0, 160, 130, 0.65)'
                    }
                ]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            afterBody: function (itens) {
                                const indice = itens[0].dataIndex;
                                const contrato = contratos[indice];
                                return [
                                    'Empresa: ' + contrato.empresa_responsavel,
                                    'Data de assinatura: ' + contrato.data_assinatura
                                ];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Valor (R$)'
                        },
                        ticks: {
                            callback: function (valor) {
                                return Number(valor).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                    maximumFractionDigits: 0
                                });
                            }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Número do contrato (SIAFE)'
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Erro ao carregar contratos acima da média:', error);
    }
}

carregarEstatisticas();
carregarGraficoMunicipios();
carregarGraficoArea();
carregarGraficoEmpresas();
carregarGraficoContratos();
