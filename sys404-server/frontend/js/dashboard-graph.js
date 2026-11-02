// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// pegando elemento canvas do gráfico
const ctx = document.getElementById('grafico-demandas');

function setarGrafico (data) {

    let labelsX = ['ABERTAS', 'EM ANDAMENTO', 'EM REVISÃO', 'CONCLUÍDAS', 'CANCELADAS']; // labels do eixo x
    // let data = [12, 24, 3, 5, 2]; // dados do gráfico
    console.log(data)
    let backgroundColor = [
        '#ff2222',
        '#ff6200',
        '#ffae00',
        '#ffd000',
        '#000000'
    ]; // cores das barras do gráfico


    // criando gráfico de barras para:
    // • quantidade de demandas abertas;
    // • quantidade de demandas em andamento;
    // • quantidade de demandas em revisão;
    // • quantidade de demandas concluídas;
    // • quantidade de demandas canceladas;
    new Chart(ctx, {
        type: 'bar', // tipo de gráfico - barra
        data: {
            labels: labelsX,
            datasets: [{
                data: data,
                backgroundColor: backgroundColor,
                borderWidth: 1, // largura da borda das barras do gráfico
            }]
        },
        options: {
            // maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true, // inicia o eixo y a partir do valor 0
                    suggestedMax: Math.max(...data) + 2,
                    grid: {
                        color: "rgb(0, 0, 0, 0.2)" // Cor das linhas de grade do eixo y
                    },
                    ticks: {
                        // Define o limite máximo de linhas/marcações no eixo Y
                        maxTicksLimit: 10,
                        font: {
                            family: "'Geist', sans-serif",
                        } 
                    }
                },

                x: {
                    grid: {
                        display: false // Oculta as linhas de grade do eixo x
                    },
                    ticks: {
                        // Define o limite máximo de linhas/marcações no eixo Y
                        font: {
                            family: "'Geist', sans-serif",
                        } 
                    }
                }
            },

            plugins: {
                legend: {
                    display: false
                },
                // ===== valores acima das colunas =====
                datalabels: {
                    anchor: 'end',      // ancora no topo da barra
                    align: 'top',       // posiciona acima
                    color: '#000000',
                    font: {
                        family: "'League Spartan', sans-serif", // fonte do valor
                        size: 20,
                        weight: 'bold'  // valor em negrito
                    },
                    formatter: (value) => value // pode formatar aqui (ex: adicionar "un.")
                }
            }
        },
        plugins: [ChartDataLabels] // registra o plugin nesse gráfico

    });

}