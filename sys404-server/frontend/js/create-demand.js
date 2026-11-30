// Vitor Leme Corrêa 26013898

const selectProjeto = document.querySelector('.opcao');
const selectMembros = document.querySelector('.opcao-membros');
const selectPrioridade = document.querySelector('.opcao4');
const inputPrazo = document.getElementById('prazo_finalizacao');
const mensagemErroData = document.getElementById('mensagem_erro_data');

let listaFeriados = [];

// =====================================================
// INICIALIZAÇÃO DA PÁGINA
// =====================================================
window.addEventListener('DOMContentLoaded', () => {
    carregarProjetosSelect();
    carregarUtilizadoresSelect();
    buscarFeriados();

    // Define a data mínima no calendário como hoje
    const campoData = document.querySelector('.data-demanda');
    if (campoData) {
        const dataAtual = new Date();
        dataAtual.setMinutes(dataAtual.getMinutes() - dataAtual.getTimezoneOffset());
        const hojeFormatado = dataAtual.toISOString().split('T')[0];
        campoData.setAttribute('min', hojeFormatado);
    }
});

// Carrega os projetos do usuário logado no <select> do formulário
async function carregarProjetosSelect() {
    if (!selectProjeto) return;

    try {
        const usuarioId = localStorage.getItem("usuario") || 1;
        const resposta = await fetch(`http://localhost:3000/projetos/${usuarioId}`);
        const projetos = await resposta.json();

        if (resposta.ok && Array.isArray(projetos)) {
            selectProjeto.innerHTML = '<option value="" disabled selected>Selecione o projeto...</option>';
            
            projetos.forEach(proj => {
                const option = document.createElement('option');
                option.value = proj.id_projeto;
                option.textContent = proj.titulo_pro;
                selectProjeto.appendChild(option);
            });
        }
        else {
            exibirErroNaTela(projetos.mensagem)
        }
    } catch (erro) {
        console.error("Erro ao carregar projetos para o select:", erro);
    }
}

// Carrega os utilizadores do banco no <select> de membros
async function carregarUtilizadoresSelect() {
    if (!selectMembros) return;

    try {
        const resposta = await fetch('http://localhost:3000/utilizadores');
        const utilizadores = await resposta.json();

        if (resposta.ok && Array.isArray(utilizadores)) {
            selectMembros.innerHTML = '<option value="" selected>Selecione um membro...</option>';
            
            utilizadores.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id_utilizador;
                option.textContent = user.nome_uti;
                selectMembros.appendChild(option);
            });
        }
    } catch (erro) {
        console.error("Erro ao carregar utilizadores para o select:", erro);
        selectMembros.innerHTML = '<option value="">Erro ao carregar membros</option>';
    }
}

// Busca feriados nacionais do ano atual na BrasilAPI
async function buscarFeriados() {
    const anoAtual = new Date().getFullYear();
    try {
        const resposta = await fetch(`https://brasilapi.com.br/api/feriados/v1/${anoAtual}`);
        if (resposta.ok) {
            listaFeriados = await resposta.json();
        }
    } catch (erro) {
        console.log("Erro ao carregar feriados:", erro);
    }
}

// =====================================================
// FUNÇÕES AUXILIARES DE MENSAGEM DE ERRO
// =====================================================
function exibirErroNaTela(texto) {
    if (mensagemErroData) {
        mensagemErroData.textContent = texto;
        mensagemErroData.style.display = 'block';
    }
}

function exibirErroApi(texto) {
    const divErroApi = document.getElementById('erro-geral-api');
    if (divErroApi) {
        divErroApi.textContent = texto;
        divErroApi.style.display = 'block';
    } else {
        alert(texto);
    }
}

// =====================================================
// VALIDAÇÃO AO ALTERAR A DATA DO PRAZO
// =====================================================
if (inputPrazo) {
    inputPrazo.addEventListener('change', function(evento) {
        const dataEscolhida = evento.target.value; 
        
        if (mensagemErroData) {
            mensagemErroData.style.display = 'none';
            mensagemErroData.textContent = '';
        }

        if (!dataEscolhida) return;

        const dataObj = new Date(dataEscolhida + 'T00:00:00');
        const diaDaSemana = dataObj.getDay(); 

        // Bloquear Finais de Semana
        if (diaDaSemana === 0 || diaDaSemana === 6) {
            exibirErroNaTela("Não é possível selecionar finais de semana. Escolha um dia útil.");
            evento.target.value = '';
            return;
        }

        // Bloquear Feriados
        const feriado = listaFeriados.find(f => f.date === dataEscolhida);
        if (feriado) {
            exibirErroNaTela(`Data inválida: ${feriado.name} é feriado nacional.`);
            evento.target.value = '';
            return;
        }
    });
}

// =====================================================
// ENVIO DO FORMULÁRIO (SUBMIT)
// =====================================================
document.querySelector('form').addEventListener('submit', async function(event) {
    event.preventDefault();

    // Limpar mensagens e bordas de erro anteriores
    document.querySelectorAll('.erro-mensagem').forEach(msg => msg.remove());
    document.querySelectorAll('.erro-borda').forEach(campo => campo.classList.remove('erro-borda'));
    
    const divErroApi = document.getElementById('erro-geral-api');
    if (divErroApi) {
        divErroApi.style.display = 'none';
        divErroApi.textContent = '';
    }

    // Validação se hoje é fim de semana ou feriado
    const dataAtualObj = new Date();
    dataAtualObj.setMinutes(dataAtualObj.getMinutes() - dataAtualObj.getTimezoneOffset());
    const hojeFormatado = dataAtualObj.toISOString().split('T')[0];
    const diaDaSemanaHoje = dataAtualObj.getDay();

    if (diaDaSemanaHoje === 0 || diaDaSemanaHoje === 6) {
        exibirErroApi("Não é permitido criar demandas aos finais de semana.");
        return;
    }

    const feriadoHoje = listaFeriados.find(f => f.date === hojeFormatado);
    if (feriadoHoje) {
        exibirErroApi(`Não é permitido criar demandas em feriados nacionais (${feriadoHoje.name}).`);
        return;
    }
    
    let formValido = true;

    function validarCampo(seletor, mensagemErro) {
        const campo = document.querySelector(seletor);
        if (!campo || !campo.value.trim()) {
            if (campo) {
                campo.classList.add('erro-borda');
                const aviso = document.createElement('span');
                aviso.classList.add('erro-mensagem');
                aviso.innerText = mensagemErro;
                campo.after(aviso);
            }
            formValido = false;
        }
    }

    validarCampo('#style-nome', 'É obrigatório preencher o nome.');
    validarCampo('.opcao', 'É obrigatório selecionar um projeto.');
    validarCampo('.opcao2', 'É obrigatório selecionar o tipo.');
    validarCampo('.opcao3', 'É obrigatório selecionar o status.');
    validarCampo('.opcao4', 'É obrigatório selecionar a prioridade.');
    validarCampo('#demanda', 'É obrigatório preencher a descrição.');

    // Validação Específica para a Data
    const campoData = document.querySelector('.data-demanda');
    if (!campoData.value.trim()) {
        campoData.classList.add('erro-borda');
        const aviso = document.createElement('span');
        aviso.classList.add('erro-mensagem');
        aviso.innerText = 'É obrigatório colocar uma data.';
        campoData.after(aviso);
        formValido = false;
    } else if (campoData.value < hojeFormatado) {
        campoData.classList.add('erro-borda');
        const aviso = document.createElement('span');
        aviso.classList.add('erro-mensagem');
        aviso.innerText = 'Data inválida (não pode ser anterior a hoje).';
        campoData.after(aviso);
        formValido = false;
    }

    if (!formValido) {
        return;
    }

    // Monta o payload para enviar à API
    const novaDemanda = {
        titulo: document.querySelector('#style-nome').value.trim(),
        descricao_dem: document.querySelector('#demanda').value.trim(),
        tipo: document.querySelector('.opcao2').value,
        status: document.querySelector('.opcao3').value,
        prioridade: document.querySelector('.opcao4').value,
        prazo_finalizacao: document.querySelector('.data-demanda').value,
        id_projeto: parseInt(document.querySelector('.opcao').value),
        id_utilizador: parseInt(document.querySelector('.opcao-membros').value),
        id_pessoalogada: usuarioLogado
    };

    console.log("Dados enviados para a API:", novaDemanda);

    try {
        const respostaApi = await fetch('http://localhost:3000/demandas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(novaDemanda)
        });

        const resultado = await respostaApi.json();


        if (!respostaApi.ok) {
            console.log(resultado.erro)
            exibirErroApi(resultado.erro || "Erro ao criar demanda no servidor.");
            return;
        }

        // Sucesso: exibe o popup
        const popup = document.getElementById('popup-sucesso');
        popup.classList.remove('popup-oculto');
        popup.classList.add('popup-ativo');

    } catch (erroConexao) {
        console.error("Erro de conexão com o servidor:", erroConexao.message);
        exibirErroApi("Não foi possível conectar ao servidor.");
    }
});

// =====================================================
// INTERAÇÕES DE UI (POPUP, CORES E LIMPEZA DE ERROS)
// =====================================================
document.getElementById('btn-prosseguir').addEventListener('click', function() {
    const popup = document.getElementById('popup-sucesso');
    popup.classList.remove('popup-ativo');
    popup.classList.add('popup-oculto');
    
    document.querySelector('form').reset();
    selectPrioridade.classList.remove('bg-baixa', 'bg-media', 'bg-alta', 'bg-critica');
});

selectPrioridade.addEventListener('change', function() {
    this.classList.remove('bg-baixa', 'bg-media', 'bg-alta', 'bg-critica');
    const valorEscolhido = this.value;
    
    if (valorEscolhido === 'baixa') {
        this.classList.add('bg-baixa');
    } else if (valorEscolhido === 'media') {
        this.classList.add('bg-media');
    } else if (valorEscolhido === 'alta') {
        this.classList.add('bg-alta');
    } else if (valorEscolhido === 'critica') {
        this.classList.add('bg-critica');
    }
});

document.querySelectorAll('input, select, textarea').forEach(campo => {
    campo.addEventListener('input', function() {
        this.classList.remove('erro-borda');
        const mensagemErro = this.nextElementSibling;
        if (mensagemErro && mensagemErro.classList.contains('erro-mensagem')) {
            mensagemErro.remove();
        }
    });
});