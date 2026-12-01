const formularioChat = document.getElementById('chat-form');
const campoPergunta = document.getElementById('chat-input');
const listaMensagens = document.getElementById('mensagens');
const botoesSugestoes = document.querySelectorAll('.sugestoes button');
const botaoEnviar = formularioChat.querySelector('button');

let enviandoPergunta = false;

function adicionarMensagem(texto, tipo) {
    const mensagem = document.createElement('div');
    mensagem.className = 'msg msg--' + tipo;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = tipo === 'usuario' ? 'Você' : 'IA';

    const balao = document.createElement('div');
    balao.className = 'balao';
    balao.textContent = texto;

    mensagem.append(avatar, balao);
    listaMensagens.appendChild(mensagem);
    listaMensagens.scrollTop = listaMensagens.scrollHeight;

    return balao;
}

async function enviarPergunta(pergunta) {
    const perguntaDigitada = pergunta.trim();

    if (perguntaDigitada === '' || enviandoPergunta) {
        return;
    }

    enviandoPergunta = true;
    campoPergunta.disabled = true;
    botaoEnviar.disabled = true;
    listaMensagens.setAttribute('aria-busy', 'true');

    for (const botao of botoesSugestoes) {
        botao.disabled = true;
    }

    adicionarMensagem(perguntaDigitada, 'usuario');
    campoPergunta.value = '';

    const respostaCarregando = adicionarMensagem('Consultando os dados...', 'bot');
    respostaCarregando.classList.add('digitando');

    try {
        const resposta = await fetch('/api/perguntar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pergunta: perguntaDigitada })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.error || 'Não foi possível responder à pergunta.');
        }

        respostaCarregando.textContent = dados.resposta;
    } catch (error) {
        console.error('Erro ao enviar pergunta para a IA:', error);
        respostaCarregando.textContent = error.message;
    } finally {
        respostaCarregando.classList.remove('digitando');
        campoPergunta.disabled = false;
        botaoEnviar.disabled = false;
        listaMensagens.setAttribute('aria-busy', 'false');
        enviandoPergunta = false;

        for (const botao of botoesSugestoes) {
            botao.disabled = false;
        }

        campoPergunta.focus();
    }
}

formularioChat.addEventListener('submit', function (evento) {
    evento.preventDefault();
    enviarPergunta(campoPergunta.value);
});

for (const botao of botoesSugestoes) {
    botao.addEventListener('click', function () {
        enviarPergunta(botao.textContent);
    });
}
