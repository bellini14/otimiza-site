# Otimiza — assinatura em React + Remotion

Pedido vigente: reconstruir do zero em React + Remotion, sem adaptar a implementação anterior. 1600 × 1200, 30 fps, 180 frames, MP4.

## Identidade

O arquivo combinado `Logo Otimiza sem tag SVG.svg` é a fonte de verdade. Preparação automatizada copia o arquivo e extrai seus atributos exatos, sem reescrever coordenadas. O símbolo tem uma faixa cinza contínua, uma ponta cinza e um path vermelho de silhueta recortada. O lettering contém seis paths e um polígono. A ordem de pintura original é preservada.

## Direção

Precisão em continuidade. Fundo off-white, escala contida, trajetórias curtas, máscara oblíqua na faixa principal, encaixe mínimo da ponta. A ativação vermelha coincide com o início da recomposição; o lettering entra com máscara horizontal enquanto o símbolo abre espaço. Sem deformação, efeitos decorativos ou blur permanente.

Timeline nova por frames:

| Evento | Frames |
|---|---|
| Construção da faixa principal | 4–46 |
| Encaixe da ponta | 7–54 |
| Ativação vermelha | 54–70 |
| Recomposição do símbolo | 66–94 |
| Entrada do wordmark | 82–112 |
| Assentamento global | 110–122 |
| Hold exato | 122–158 |
| Saída | 158–176 |

Todos os cálculos dependem apenas do frame. Curvas cúbicas customizadas, com clamps explícitos. A geometria retorna à transformação identidade antes do hold. A composição final usa a relação espacial do SVG completo.

## Arquitetura e evidências

`LogoAnimation → Symbol → ShapeTop / ShapeBottom / RedDot`, e `Wordmark`. Geometria gerada separada da timeline e dos componentes. A mesma composição Remotion atende Studio, renders de quadros e MP4. Verificar fidelidade dos atributos vetoriais, determinismo ao buscar frames fora de ordem, hold imóvel, espaço entre símbolo e lettering, metadata do vídeo e revisão visual do render.
