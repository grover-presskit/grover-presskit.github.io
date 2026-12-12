/* SUA AGENDA. Para cada data nova, copie um bloco { ... }, e coloque o flyer e o vídeo na pasta "agenda".
   Só "data", "evento" e "local" são obrigatórios. O que ficar vazio não aparece.
   Depois do dia do show, a data sai do site sozinha. */
window.GROVER_AGENDA = [
  {
    data: "2026-12-26",            // ano-mês-dia
    hora: "",                      // Ex.: "16h"
    evento: "Brisa in Brasa",
    detalhe: "Sunset Experience",
    local: "Maza Lounge",
    cidade: "",                    // Ex.: "Joinville, SC"
    lineup: ["Tetti", "Grover", "Sucatelli", "Gidraw"],
    flyer: "agenda/brisa-26-12-flyer.jpg",
    video: "agenda/brisa-26-12.mp4",
    capaVideo: "agenda/brisa-26-12-poster.jpg",
    ingresso: ""                   // link da venda ou da lista
  }
];
