async function carregarDadosTelaInicial() {
    try {
        //faz o fetch para receber os dados que vieram da rota
        const [resObras, resMunicipios, resInvestimento] = await Promise.all([
            fetch('/api/obras'),
            fetch('/api/municipios'),
            fetch('/api/investimento')
        ]);

        //verifica se as respostas chegaram corretamente
        if (!resObras.ok || !resMunicipios.ok || !resInvestimento.ok) {
            throw new Error('Erro ao buscar dados da API');
        }

        //promise executa varias funcoes assincronas ao mesmo tempo
        const [obrasResponse, municipiosResponse, investimentoResponse] = await Promise.all([
            resObras.json(),
            resMunicipios.json(),
            resInvestimento.json()
        ]);


        //atualiza os elementos do html com os dados recebidos
        document.getElementById('hero-total').textContent = Number(obrasResponse.totalObras).toLocaleString('pt-BR');
        document.getElementById('hero-municipios').textContent = Number(municipiosResponse.totalMunicipios).toLocaleString('pt-BR');
        document.getElementById('hero-investimento').textContent =
            Number(investimentoResponse.totalInvestimento).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
                maximumFractionDigits: 0
            });
    }
    catch (error) {
        console.error('Erro ao carregar dados da tela inicial:', error);
    }
}

//chama a funcao para carregar os dados da tela inicial
carregarDadosTelaInicial();
