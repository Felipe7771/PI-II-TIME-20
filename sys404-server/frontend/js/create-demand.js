// Carrega os projetos do usuário logado no <select> do formulário
async function carregarProjetosSelect() {
    const selectProjeto = document.querySelector('.opcao');
    if (!selectProjeto) return;

    try {
        const usuarioId = localStorage.getItem("usuario") || 1;
        const resposta = await fetch(`http://localhost:3000/projetos/${usuarioId}`);
        const projetos = await resposta.json();

        if (resposta.ok && Array.isArray(projetos)) {
            selectProjeto.innerHTML = '<option value="">Selecione o projeto...</option>';
            
            projetos.forEach(proj => {
                const option = document.createElement('option');
                option.value = proj.id_projeto;
                option.textContent = proj.titulo_pro;
                selectProjeto.appendChild(option);
            });
        }
    } catch (erro) {
        console.error("Erro ao carregar projetos para o select:", erro);
    }
}

// Chame essa função junto com o carregamento dos feriados
window.addEventListener('DOMContentLoaded', () => {
    carregarProjetosSelect();
});


window.addEventListener('DOMContentLoaded', () => {
    const campoData = document.querySelector('.data-demanda');
    const dataAtual = new Date();
    // Ajusta o fuso horário para não dar problema de dia anterior
    dataAtual.setMinutes(dataAtual.getMinutes() - dataAtual.getTimezoneOffset());
    const hojeFormatado = dataAtual.toISOString().split('T')[0];
    
    campoData.setAttribute('min', hojeFormatado);
});

document.querySelector('form').addEventListener('submit', async function(event) {
    event.preventDefault();

    // Limpar mensagens e bordas de erro de tentativas anteriores
    document.querySelectorAll('.erro-mensagem').forEach(msg => msg.remove());
    document.querySelectorAll('.erro-borda').forEach(campo => campo.classList.remove('erro-borda'));

    const dataAtualObj = new Date();
    dataAtualObj.setMinutes(dataAtualObj.getMinutes() - dataAtualObj.getTimezoneOffset());
    const hojeFormatado = dataAtualObj.toISOString().split('T')[0];
    const diaDaSemanaHoje = dataAtualObj.getDay();

    if (diaDaSemanaHoje === 0 || diaDaSemanaHoje === 6) {
        exibirErroNaTela("Não é permitido criar demandas aos finais de semana.");
        return;
    }

    const feriadoHoje = listaFeriados.find(f => f.date === hojeFormatado);
    if (feriadoHoje) {
        exibirErroNaTela(`Não é permitido criar demandas em feriados nacionais (${feriadoHoje.name}).`);
        return;
    }
    
    let formValido = true;


    // Função auxiliar genérica
    function validarCampo(seletor, mensagemErro) {
        const campo = document.querySelector(seletor);
        
        if (!campo.value.trim()) {
            campo.classList.add('erro-borda');
            
            const aviso = document.createElement('span');
            aviso.classList.add('erro-mensagem');
            aviso.innerText = mensagemErro;
            campo.after(aviso);
            
            formValido = false;
        }
    }

    // Aplicar validação genérica (Retiramos a data daqui)
    validarCampo('#style-nome', 'É obrigatório preencher o nome.');
    validarCampo('.opcao', 'É obrigatório selecionar um projeto.');
    validarCampo('.opcao2', 'É obrigatório selecionar o tipo.');
    validarCampo('.opcao3', 'É obrigatório selecionar o status.');
    validarCampo('.opcao4', 'É obrigatório selecionar a prioridade.');
    validarCampo('#demanda', 'É obrigatório preencher a descrição.');

    // Validação Específica para a Data
    const campoData = document.querySelector('.data-demanda');
    if (!campoData.value.trim()) {
        // Data vazia
        campoData.classList.add('erro-borda');
        const aviso = document.createElement('span');
        aviso.classList.add('erro-mensagem');
        aviso.innerText = 'É obrigatório colocar uma data.';
        campoData.after(aviso);
        formValido = false;
    } else {
        //  Data anterior a hoje
        // Cria a data de hoje no formato YYYY-MM-DD para comparar com o input
        const dataAtual = new Date();
        const ano = dataAtual.getFullYear();
        const mes = String(dataAtual.getMonth() + 1).padStart(2, '0');
        const dia = String(dataAtual.getDate()).padStart(2, '0');
        const hojeFormatado = `${ano}-${mes}-${dia}`;

        if (campoData.value < hojeFormatado) {
            campoData.classList.add('erro-borda');
            const aviso = document.createElement('span');
            aviso.classList.add('erro-mensagem');
            aviso.innerText = 'Data inválida (não pode ser anterior a hoje).';
            campoData.after(aviso);
            formValido = false;
        }
    }

    

    //Bloqueia a execução se houver erros
    if (!formValido) {
        return;
    }

    //Se tudo estiver correto, mostra o popup em vez do alert
    const novaDemanda = {
        titulo: document.querySelector('#style-nome').value.trim(),
        descricao_dem: document.querySelector('#demanda').value.trim(),
        tipo: document.querySelector('.opcao2').value,
        status: document.querySelector('.opcao3').value,
        prioridade: document.querySelector('.opcao4').value,
        prazo_finalizacao: document.querySelector('.data-demanda').value,
        id_projeto: parseInt(document.querySelector('.opcao').value),
        id_utilizador: parseInt(localStorage.getItem("usuario")) || 1
    };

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
            exibirErroNaTela(resultado.erro || "Erro ao criar demanda no servidor.");
            return;
        }

        // Se deu tudo certo na API, exibe o popup de sucesso
        const popup = document.getElementById('popup-sucesso');
        popup.classList.remove('popup-oculto');
        popup.classList.add('popup-ativo');

    } catch (erroConexao) {
        console.error("Erro de conexão com o servidor:", erroConexao);
        exibirErroNaTela("Não foi possível conectar ao servidor.");
    }
});

document.getElementById('btn-prosseguir').addEventListener('click', function() {
    const popup = document.getElementById('popup-sucesso');
    
    // Esconde o popup
    popup.classList.remove('popup-ativo');
    popup.classList.add('popup-oculto');
    
    // Limpa todos os campos do formulário para a tela voltar zerada
    document.querySelector('form').reset();

    // REMOVE A COR DO CAMPO DE PRIORIDADE VOLTANDO AO PADRÃO
    document.querySelector('.opcao4').classList.remove('bg-baixa', 'bg-media', 'bg-alta', 'bg-critica');
});

const selectPrioridade = document.querySelector('.opcao4');

selectPrioridade.addEventListener('change', function() {
    // 1. Remove qualquer classe de cor antiga que tenha sido aplicada antes
    this.classList.remove('bg-baixa', 'bg-media', 'bg-alta', 'bg-critica');
    
    // 2. Verifica qual valor foi selecionado e adiciona a classe correspondente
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
        // Remove a borda vermelha de erro do próprio campo
        this.classList.remove('erro-borda');
        
        // Verifica se o elemento logo abaixo é a mensagem de erro e a remove
        const mensagemErro = this.nextElementSibling;
        if (mensagemErro && mensagemErro.classList.contains('erro-mensagem')) {
            mensagemErro.remove();
        }
    });
});

document.getElementById('btn-prosseguir').addEventListener('click', function() {
    const popup = document.getElementById('popup-sucesso');
    
    // Esconde o popup
    popup.classList.remove('popup-ativo');
    popup.classList.add('popup-oculto');
    
    // Limpa todos os campos do formulário para a tela voltar zerada
    document.querySelector('form').reset();

    // ADICIONE ESTAS DUAS LINHAS AQUI PARA LIMPAR OS MEMBROS TAMBÉM:
    membrosSelecionados = [];
    document.getElementById('lista-membros').innerHTML = '';
});


const inputBuscaMembro = document.getElementById('input-busca-membro');
const caixaSugestoes = document.getElementById('sugestoes-membros');
const listaMembros = document.getElementById('lista-membros');

// 1. Simulando o futuro Banco de Dados (API)
const bancoDeDadosSimulado = [
    { id: '1', nome: 'Vitor Leme' },
    { id: '2', nome: 'Felipe' },
    { id: '3', nome: 'Yago' },
    { id: '4', nome: 'Maria Aparecida' },
    { id: '5', nome: 'Maria Clara' },
    { id: '6', nome: 'João Vitor' },
    { id: '7', nome: 'Carlos Eduardo' }
];

let membrosSelecionados = [];

// 2. Ouvinte que roda toda vez que o utilizador digita uma letra no input
inputBuscaMembro.addEventListener('input', function() {
    const termoBusca = this.value.toLowerCase().trim();
    
    if (termoBusca === '') {
        caixaSugestoes.innerHTML = '';
        caixaSugestoes.classList.add('sugestoes-ocultas');
        return;
    }

    const resultadosEncontrados = bancoDeDadosSimulado.filter(membro => 
        membro.nome.toLowerCase().includes(termoBusca)
    );

    renderizarSugestoes(resultadosEncontrados);
});

// 3. Função para desenhar as opções encontradas na tela
function renderizarSugestoes(resultados) {
    caixaSugestoes.innerHTML = ''; 

    if (resultados.length === 0) {
        caixaSugestoes.innerHTML = '<div class="sugestao-item" style="cursor: default;">Nenhum membro encontrado...</div>';
        caixaSugestoes.classList.remove('sugestoes-ocultas');
        return;
    }

    resultados.forEach(membro => {
        const divOpcao = document.createElement('div');
        divOpcao.classList.add('sugestao-item');
        divOpcao.textContent = membro.nome;
        
        divOpcao.addEventListener('click', function() {
            adicionarMembroNaTela(membro.id, membro.nome);
        });

        caixaSugestoes.appendChild(divOpcao);
    });

    caixaSugestoes.classList.remove('sugestoes-ocultas');
}

// 4. Função que cria a bolinha vermelha e salva o membro
function adicionarMembroNaTela(idMembro, nomeMembro) {
    if (membrosSelecionados.some(membro => membro.valor === idMembro)) {
        alert('Este membro já foi adicionado à demanda!');
        limparBusca();
        return;
    }

    membrosSelecionados.push({ valor: idMembro, nome: nomeMembro });

    const badge = document.createElement('div');
    badge.classList.add('membro-badge');
    badge.innerHTML = `${nomeMembro} <span data-valor="${idMembro}">✖</span>`;

    listaMembros.appendChild(badge);
    limparBusca();

    badge.querySelector('span').addEventListener('click', function() {
        const valorParaRemover = this.getAttribute('data-valor');
        membrosSelecionados = membrosSelecionados.filter(m => m.valor !== valorParaRemover);
        badge.remove();
    });
}

function limparBusca() {
    inputBuscaMembro.value = '';
    caixaSugestoes.classList.add('sugestoes-ocultas');
}

// 5. UX: Fechar o balão de sugestões se o utilizador clicar fora dele
document.addEventListener('click', function(event) {
    if (!inputBuscaMembro.contains(event.target) && !caixaSugestoes.contains(event.target)) {
        caixaSugestoes.classList.add('sugestoes-ocultas');
    }
});

const inputPrazo = document.getElementById('prazo_finalizacao');
const mensagemErro = document.getElementById('mensagem_erro_data');

let listaFeriados = [];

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

buscarFeriados();

inputPrazo.addEventListener('change', function(evento) {
    const dataEscolhida = evento.target.value; 
    
    // Sempre que o utilizador clica numa data nova, esconde o erro antigo primeiro
    mensagemErro.style.display = 'none';
    mensagemErro.textContent = '';

    if (!dataEscolhida) return;

    const dataObj = new Date(dataEscolhida + 'T00:00:00');
    const diaDaSemana = dataObj.getDay(); 

    //Bloquear Finais de Semana
    if (diaDaSemana === 0 || diaDaSemana === 6) {
        exibirErroNaTela("Não é possível selecionar finais de semana. Escolha um dia útil.");
        evento.target.value = ''; // Limpa o calendário
        return;
    }

    //Bloquear Feriados
    const feriado = listaFeriados.find(f => f.date === dataEscolhida);
    if (feriado) {
        exibirErroNaTela(`Data inválida: ${feriado.name} é feriado nacional.`);
        evento.target.value = ''; // Limpa o calendário
        return;
    }
});

// Função auxiliar para mostrar o erro sem usar alert()
function exibirErroNaTela(texto) {
    mensagemErro.textContent = texto;
    mensagemErro.style.display = 'block'; // Mostra a mensagem vermelha na tela
}