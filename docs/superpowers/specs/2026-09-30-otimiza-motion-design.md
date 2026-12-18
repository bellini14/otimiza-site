# Otimiza — alinhamento e ativação

O usuário pediu uma animação inteiramente nova, usando os SVGs oficiais. A implementação anterior foi retirada da pasta ativa e não participa da solução. O vídeo é apenas uma referência conceitual.

## Identidade e estrutura

O arquivo combinado Logo Otimiza sem tag SVG.svg é a fonte única de geometria, cores e composição. Os SVGs separados de ícone e lettering são exportações em coordenadas diferentes e ficam preservados como referência. O símbolo contém três paths na ordem original: extremidade cinza, peça vermelha irregular e faixa principal cinza. O wordmark contém seis paths e um polygon. Os pontos dos i fazem parte dos respectivos compound paths. Não existem fontes ou imagens no SVG.

Todos os atributos d/points e a ordem de pintura são preservados. As cores oficiais são #5A6572 e #F7114D. Novos grupos semânticos, clipPaths e filtros operam sobre os elementos originais.

## Coreografia

Alinhamento e ativação: faixa contínua, máscara oblíqua e movimento rígido curto. A extremidade cinza entra 100 ms depois, com deslocamento de apenas 4–6 px perto do encaixe. As formas continuam se alinhando até 2,05 s. A peça vermelha original entra em 2,10 s, com overshoot de 2,5% e reação cinza de aproximadamente 1,4 px. Recomposição e abertura do lettering se sobrepõem. O conjunto estabiliza de 99,2% a 100%, permanece imóvel e se retira suavemente.

- Organização: 0,12–2,05 s; máscara oblíqua concluída em 1,75 s.
- Ativação: 2,10–2,55 s.
- Recomposição: 2,50–3,34 s.
- Wordmark: 3,06–3,82 s.
- Estabilização: 3,72–4,20 s.
- Hold: 4,20–5,24 s.
- Retirada: 5,24–5,92 s; campo limpo até 6 s.

## Implementação

Uma timeline GSAP central, com curvas CustomEase e parâmetros em config.js. svg.js carrega o SVG oficial, organiza seus elementos sem deformação e calcula a composição pelos bounds. motion.js coreografa todos os eventos. preview.js oferece reprodução e seek determinístico. A cena permanece SVG vivo, sem componentes raster.

A rasterização acontece apenas ao capturar cada quadro final do vídeo. Exportar 1600×1200 e 3840×2160 a 30 fps por 6 segundos. A composição 16:9 altera o campo de fundo sem modificar o desenho da marca.

## Validação

Comparar os dez elementos com o arquivo oficial e confirmar as cores. Verificar ausência de image/text/foreignObject, duração de seis segundos, transformações finais identidade, distância positiva entre símbolo e lettering e hold serializado idêntico. Revisar a reprodução completa e os quadros. Decodificar os 180 quadros de cada MP4 e verificar taxa, timestamps, dimensão, extremos limpos e hold estável.
