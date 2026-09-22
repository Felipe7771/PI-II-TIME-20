document.querySelector('form').addEventListener('submit', function(event) {
    event.preventDefault();

    // Limpar mensagens e bordas de erro de tentativas anteriores
    document.querySelectorAll('.erro-mensagem').forEach(msg => msg.remove());
    document.querySelectorAll('.erro-borda').forEach(campo => campo.classList.remove('erro-borda'));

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
    const popup = document.getElementById('popup-sucesso');
    popup.classList.remove('popup-oculto');
    popup.classList.add('popup-ativo');
}); // Fim do evento de submit do formulário

// Evento para o botão "Prosseguir" do Popup
    document.getElementById('btn-prosseguir').addEventListener('click', function() {
    const popup = document.getElementById('popup-sucesso');
    
    // Esconde o popup
    popup.classList.remove('popup-ativo');
    popup.classList.add('popup-oculto');
    
    // Limpa todos os campos do formulário para a tela voltar zerada
    document.querySelector('form').reset();
});