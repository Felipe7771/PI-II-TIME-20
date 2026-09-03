// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// pegando elemento canvas do gráfico
const ctx = document.getElementById('grafico-demandas');

let labelsX = ['Abertas', 'Em Andamento', 'Em Revisão', 'Concluídas', 'Canceladas']; // labels do eixo x
let data = [12, 19, 3, 5, 2]; // dados do gráfico
let backgroundColor = [
    'rgba(255, 99, 132, 1)',
    'rgba(54, 162, 235, 1)',
    'rgba(255, 206, 86, 1)',
    'rgba(75, 192, 192, 1)',
    'rgba(153, 102, 255, 1)'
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
                grid: {
                    color: "rgb(0, 0, 0, 0.2)" // Cor das linhas de grade do eixo y
                },
                ticks: {
                    // Define o limite máximo de linhas/marcações no eixo Y
                    maxTicksLimit: 5 
                }
            },

            x: {
                grid: {
                    display: false // Oculta as linhas de grade do eixo x
                }
            }
        },

        plugins: {
            legend: {
                display: false // Oculta a legenda do dataset
            }
        }
    }

});