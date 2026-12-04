---
version: 1
slug: "mobile"
primary_target: "mobile"
related_targets: []
---

# Surface: mobile (app VANTYX (protótipo Expo, todas as abas)

Modo: Operate. Público: jogadores de 16 a 25 anos, celular, à noite, perto das partidas. Tarefa: continuar aprendendo, achar parceiro, entrar ou criar sala. Dados de demonstração, rotulados como tal.

## Direction contract

THESIS: Cada jogador é a estrela da própria transmissão: nível, sequência e salas se leem como placar ao vivo. Recusa o app gamer de cartões neon com brilho e o feed genérico.

OWN-WORLD: Grafite em escala neutra estrita de 9 degraus (disciplina do Monocromático: nenhum cinza fora da escala), branco giz. Amarelo placar = progresso e ação principal, nada mais. Vermelho = só "ao vivo/agora" e erro. Componentes: score bug com corte diagonal na borda direita, lower-third com tarja amarela à esquerda, chaves em hairlines de ângulo reto, carimbos de estado. Archivo condensada itálica 900 em caixa alta só em números e títulos; corpo na fonte do sistema.

STORY: O jogador entende onde está (placar), o que fazer agora (lower-third do próximo passo) e onde jogar hoje (salas ao vivo); continua a aula ou entra numa sala em um toque.

FIRST VIEWPORT: Home. Topo: score bug de largura total (nick e plataforma | nível em amarelo | streak em grafite com chama amarela; vermelho fica só para AO VIVO e erro), barra de XP de 6px logo abaixo. Depois o lower-third "Continue de onde parou" com o botão amarelo. Depois "Salas" com a tag AO VIVO e cartões de partida. Tab bar nativa com o item ativo em amarelo.

FORM: Transmissão (pacote gráfico de esports), minha escolha número 1, fundida com a disciplina do Monocromático por escolha do usuário ("escolhi o segundo, mas também gostei do quarto"). seed:ffa42e55540e516a. Interação assinatura: o placar rola os dígitos quando XP, nível ou vagas mudam; subir de nível vira um replay de transmissão (lower-third grande entra com wipe diagonal + haptic de sucesso). Movimento: wipes diagonais curtos (180 a 240ms, ease-out forte) para lower-thirds, springs críticos para sheets, pressão com escala 0.97, nada pisca; movimento reduzido troca tudo por fade.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
