document.addEventListener('DOMContentLoaded', async () => {
    let flamengoData = {};
    const searchInput = document.querySelector('input[type="text"]');
    const searchButton = document.querySelector('button'); // Assumindo que há um botão para buscar
    const resultsContainer = document.getElementById('search-results');
    const staticContent = document.getElementById('static-content');

    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        flamengoData = await response.json();
        renderizarConteudoInicial(); // Renderiza o conteúdo inicial assim que os dados são carregados
    } catch (error) {
        console.error('Erro ao carregar os dados:', error);
        resultsContainer.innerHTML = '<p>Falha ao carregar os dados. Tente recarregar a página.</p>';
        return;
    }

    // Adiciona o evento de clique no botão de busca
    if (searchButton) {
        searchButton.addEventListener('click', iniciarBusca);
    }

    // Permite buscar pressionando "Enter" no campo de texto
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            iniciarBusca();
        }
    });

    /**
     * Renderiza o conteúdo inicial da página (ídolos, técnicos e títulos) a partir do data.json.
     */
    function renderizarConteudoInicial() {
        const idolosGrid = document.getElementById('idolos-grid');
        const tecnicosGrid = document.getElementById('tecnicos-grid');
        const titulosContainer = document.getElementById('titulos-container');

        // Limpa containers para garantir que não haja duplicação
        idolosGrid.innerHTML = '';
        tecnicosGrid.innerHTML = '';
        // Limpa apenas os cards, preservando o H2
        titulosContainer.querySelectorAll('.trophy-card').forEach(card => card.remove());

        flamengoData.idolos.forEach(item => {
            idolosGrid.appendChild(criarPlayerCard(item));
        });

        flamengoData.tecnicos.forEach(item => {
            tecnicosGrid.appendChild(criarPlayerCard(item));
        });

        flamengoData.titulos.forEach(item => {
            titulosContainer.appendChild(criarTrophyCard(item));
        });
    }

    /**
     * Cria um card para um ídolo ou técnico.
     * @param {object} item - O objeto do ídolo/técnico.
     * @returns {HTMLElement} - O elemento <article> do card.
     */
    function criarPlayerCard(item) {
        const article = document.createElement('article');
        article.classList.add('player-card');

        // Adiciona os anos ao card se for um título (para a tela de busca)
        const anosHtml = item.anos ? `<p class="trophy-years"><strong>Anos:</strong> ${item.anos}</p>` : '';

        article.innerHTML = `
            <img src="${item.imagem}" alt="${item.nome}" class="player-photo">
            <h2>${item.titulo || item.nome}</h2>
            <p>${item.descricao}</p>
            ${anosHtml}
        `;
        return article;
    }

    /**
     * Cria um card para um título.
     * @param {object} item - O objeto do título.
     * @returns {HTMLElement} - O elemento <article> do card.
     */
    function criarTrophyCard(item) {
        const article = document.createElement('article');
        article.classList.add('trophy-card');
        article.innerHTML = `
            <img src="${item.imagem}" alt="${item.nome}" class="trophy-photo">
            <div class="trophy-info">
                <h3>${item.nome} - ${item.quantidade} Título(s)</h3>
                <p>${item.descricao}</p>
                <p class="trophy-years"><strong>Anos:</strong> ${item.anos}</p>
            </div>
        `;
        return article;
    }

    /**
     * Inicia o processo de busca, obtendo o termo e orquestrando as funções.
     */
    function iniciarBusca() {
        const termoBusca = searchInput.value.toLowerCase().trim();
        limparResultados();

        if (!termoBusca) {
            // Se a busca estiver vazia, mostra o conteúdo estático e esconde os resultados
            staticContent.style.display = 'block';
            resultsContainer.style.display = 'none';
            return;
        }

        const resultados = buscarItens(termoBusca);
        // Esconde o conteúdo estático para mostrar apenas os resultados da busca
        staticContent.style.display = 'none';
        renderizarResultados(resultados);
        resultsContainer.style.display = 'block';
    }

    /**
     * Busca nos dados do Flamengo (ídolos, técnicos e títulos) pelo termo fornecido.
     * @param {string} termoBusca - O termo a ser pesquisado.
     * @returns {Array} - Uma lista de itens que correspondem ao termo de busca.
     */
    function buscarItens(termoBusca) {
        const todasCategorias = [...flamengoData.idolos, ...flamengoData.tecnicos, ...flamengoData.titulos];

        return todasCategorias.filter(item => {
            const nome = item.nome?.toLowerCase() || '';
            const descricao = item.descricao?.toLowerCase() || '';
            const anos = item.anos?.toLowerCase() || '';
            const titulo = item.titulo?.toLowerCase() || '';

            return nome.includes(termoBusca) || descricao.includes(termoBusca) || anos.includes(termoBusca) || titulo.includes(termoBusca);
        });
    }

    /**
     * Renderiza os resultados da busca na página.
     * @param {Array} resultados - A lista de itens a serem exibidos.
     */
    function renderizarResultados(resultados) {
        if (resultados.length === 0) {
            resultsContainer.innerHTML = '<p>Nenhum resultado encontrado para sua busca.</p>';
            return;
        }

        // Usa um DocumentFragment para otimizar a performance, evitando múltiplos reflows
        const grid = document.createElement('div');
        grid.className = 'player-grid'; // Usa o mesmo grid para os resultados da busca

        resultados.forEach(item => grid.appendChild(criarCardResultado(item)));
        resultsContainer.appendChild(grid);

        // Rola a página para o primeiro resultado da busca
        const primeiroResultado = resultsContainer.querySelector('.player-card');
        if (primeiroResultado) {
            primeiroResultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    /**
     * Cria um elemento <article> (card) para um item de resultado.
     * @param {object} item - O objeto de dados (ídolo, técnico ou título).
     * @returns {HTMLElement} - O elemento <article> criado.
     */
    function criarCardResultado(item) {
        // Verifica se o item é um título ou um jogador/técnico pela presença da propriedade 'anos'
        // Para a busca, todos os cards usarão o layout de player-card para consistência.
        return criarPlayerCard(item);
    }

    /**
     * Limpa a área de resultados de busca.
     */
    function limparResultados() {
        resultsContainer.innerHTML = '';
    }
});