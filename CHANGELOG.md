# Histórico de versões — Sistema de gestão Estampas de A a Z

A versão atual aparece no rodapé do Painel e na tela de login.

## 1.14.0 — 13/12/2026 — Configurações
- Nova tela **Configurações** (só para administrador), no menu.
- **Usuários e permissões:** o administrador escolhe o que cada nível (Gestor, Vendas, Produção, Consulta) pode fazer em cada área: sem acesso, só ver ou ver e editar. Vale nas telas e no banco de dados. Botão "Voltar ao padrão" e nível sugerido para novos usuários.
- **Senhas e acesso:** tamanho mínimo da senha, exigir letras e números e "sair sozinho depois de X dias sem usar". Quem entrar com uma senha fora da regra cria uma nova na hora. Botão **Desconectar todos os aparelhos** (para celular perdido ou alguém que saiu da empresa).
- **Propostas e pedidos:** ligar ou desligar "pedido só a partir de proposta"; validade, prazo e condições de pagamento das propostas vieram da tela Empresa para cá.
- Regras do banco testadas automaticamente (20 situações) antes de cada publicação; se algum teste falhar, nada é publicado.

## 1.13.0 — 12/12/2026 — campos no celular
- A tecla "Ir"/"Enter" do teclado agora passa para o próximo campo; só o botão Salvar salva (antes salvava e fechava a janela no meio do preenchimento).
- Campo de quantidade mais largo (cabem 4 ou mais dígitos) e rótulo "Preço un. (R$)" mais curto.
- Valores: "1.500" passa a valer mil e quinhentos (antes virava 1,50); "29.90" continua 29,90. Valor que não é número fica em vermelho com o aviso "Valor inválido".
- Com o teclado aberto, a barra de baixo mostra só o Salvar e o campo em uso rola para ficar visível.
- Campos com problema ficam com borda vermelha e mensagem embaixo do próprio campo (obrigatório vazio, WhatsApp sem DDD, e-mail incompleto). O aviso aparece ao sair do campo e o Salvar só grava depois de corrigir.
- WhatsApp/telefone formatado enquanto digita: (11) 99999-0000.
- Preenchimento automático do navegador desligado nos campos dos formulários (evita sugerir os seus próprios dados no cadastro de clientes).
- Escolha do cliente em propostas e pedidos com lista própria, que filtra pelo nome ou pelo telefone enquanto você digita (a lista do navegador falhava no celular).
- Link "Ver proposta" do pedido com área de toque maior.

## 1.12.0 — 12/12/2026
- Todo pedido agora nasce de uma proposta. O botão "+ Pedido" (e o botão redondo no celular) abre a lista de propostas que ainda não viraram pedido; é só abrir a proposta e tocar em "Aprovar e gerar pedido". Se não houver proposta, o botão "+ Nova proposta" já abre uma.
- Ao aprovar, o sistema confere se a proposta tem cliente e ao menos um item.
- O pedido mostra de qual proposta veio, com o atalho "Ver proposta".
- Regra de segurança no banco: um pedido só é gravado se apontar para uma proposta existente (vale mesmo fora do aplicativo). Só a restauração de backup, feita pelo administrador, escapa da regra.

## 1.11.0 — 12/12/2026
- **Ficha técnica** no lugar de “Insumos usados por unidade”: lista das matérias-primas para fabricar 1 unidade. Cada linha tem **consumo por unidade** ou **“rende quantas peças”** (ex.: 1 folha rende 2 estampas → 0,5 folha), **perda (%)**, o consumo real e o custo da linha.
- **Custo do produto no formato da planilha**: VARIÁVEL (Material, Papel, Tinta, Embalagem, Despesas — pela ficha técnica), FIXO por peça (Mão de obra = tempo × valor da hora; Custos diversos = custos fixos do mês ÷ produção média; Impostos), CUSTO TOTAL, taxas SOBRE O PREÇO (taxa de recebíveis, impostos em %), margem desejada e **preço sugerido** = custo ÷ (1 − taxa − impostos − margem). Mostra o lucro por peça no preço atual.
- Produto: novo campo **Tempo de produção (minutos)**; “Outros custos” virou **Despesas extras por unidade**. Produtos antigos com mão de obra em R$ continuam usando esse valor até receberem o tempo.
- **Copiar a ficha de outro produto** e **Ficha técnica em PDF** para a produção.
- **Empresa e dados › Custos e precificação**: valor da hora, produção média por mês, taxa média de recebíveis, margem desejada padrão, impostos (zero por enquanto, valor mensal tipo DAS ou % sobre a venda) e a lista de **custos fixos do mês**, com o total e o valor por peça.
- Insumos agora pertencem a um **grupo da ficha técnica** (Material, Papel, Tinta, Embalagem, Despesas); as categorias antigas são convertidas automaticamente na exibição.
- Pedidos: a baixa de estoque passa a considerar o rendimento e a perda da ficha técnica. O lucro por pedido e a margem da lista de produtos usam o custo completo (variável + fixo por peça) e as taxas sobre o preço.
- O frete de entrega continua no pedido, cobrado do cliente, fora do custo do produto.

## 1.10.0 — 12/12/2026
- **Produto com Código**: novo campo obrigatório **Código**, único (não deixa repetir), que identifica o produto. O sistema sugere o próximo código pela categoria — 3 letras + número, ex.: Camisetas → CAM-001, CAM-002; sem categoria → PRD-001 — e você pode trocar. Letras ficam em maiúsculas e espaços viram hífen (“cam 10” → CAM-10).
- O campo **Produto** passou a se chamar **Descrição**; o antigo “Descrição para a proposta” virou **Detalhes para a proposta e o catálogo**.
- O código aparece na lista de Produtos e preços (produto sem código mostra “sem código” em vermelho), na busca, na escolha do produto nos itens de pedidos e propostas, e no cadastro pelo Catálogo.

## 1.9.0 — 12/12/2026
- **Conexão (correção)**: o aviso “Sem resposta do servidor” aparecia depois de 10 segundos mesmo com o sistema conectado e salvando normalmente. Acontecia quando os dados guardados no aparelho já estavam iguais aos do servidor: o servidor não reenviava nada e o sistema ficava esperando uma confirmação que nunca chegava. Agora o sistema recebe essa confirmação e mostra “Sincronizado”.
- Avisos de conexão mais claros: “Sem internet”, “Conexão lenta…”, “Reconectando…”, “Limite diário atingido” (plano gratuito; volta por volta das 5h), “Sem permissão”, “Sessão expirada”. **Toque no aviso** para ver a explicação; nos erros, toque de novo para recarregar. O ponto fica vermelho quando há erro.
- **Cadastro de Categorias de produtos** (menu Categorias, ou botão “Categorias” em Produtos e preços): nome, descrição e ativa/inativa, com a quantidade de produtos em cada uma. Atalho para cadastrar de uma vez as categorias que os produtos já usam, ou criar categorias sugeridas.
- No produto e no catálogo, a categoria passa a ser escolhida da lista cadastrada. Renomear uma categoria atualiza os produtos dela; excluir avisa quantos produtos ficam sem categoria. Não deixa criar duas categorias com o mesmo nome.
- Produtos e preços ganhou filtro por categoria (inclui “Sem categoria”).
- Regras do banco (firestore.rules): incluída a coleção “categorias” (segue as permissões de Produtos). Publicar no Console do Firebase para que usuários que não são administradores vejam as categorias; o administrador já tem acesso.

## 1.8.0 — 12/12/2026
- **Quadro de produção**: em Pedidos, escolha **Lista** ou **Quadro**. O quadro mostra uma coluna por situação (Novo, Arte em aprovação, Em produção, Pronto, Entregue — este só com os últimos 14 dias). Mude a situação pelas setas ← → do cartão ou, no computador, arrastando o cartão; sempre com **Desfazer**. O sistema lembra a forma escolhida.
- **Busca única**: botão de lupa no topo (celular) e **Buscar** no menu lateral (computador; atalho “/” ou Ctrl+K). Procura ao mesmo tempo em clientes (nome, telefone, cidade), pedidos (número, cliente, item), propostas, produtos e fornecedores.
- **Menu ⋯ nas janelas** (celular): o rodapé mostra só as ações principais (como WhatsApp e Mover); as demais, incluindo Excluir, ficam no botão ⋯.
- **Filtros que continuam para o lado** ganham um esmaecido na borda, mostrando que dá para arrastar.
- Produtos e insumos sem categoria não mostram mais “Sem categoria”.
- Letras pequenas aumentadas: selos de 12 para 13 px, detalhes das listas, legendas e valores secundários para 14 px, rótulos do menu de baixo de 12 para 13 px.

## 1.7.0 — 11/12/2026
Usabilidade:
- **Painel começa pelo que fazer hoje**: saudação e o card **Para hoje** com entregas atrasadas, entregas de hoje e dos próximos 3 dias, cobranças vencidas (com botão **Cobrar no WhatsApp**), aniversariantes (com **Mandar parabéns**) e estoque abaixo do mínimo. O resumo do mês e o teto do MEI ficaram num bloco menor, mais abaixo.
- **Pedido mais rápido de lançar**: a ordem agora é cliente → itens → entrega e pagamento; a data do pedido (já vem com hoje) e a situação (numa linha só) ficam depois. O **total** aparece sempre ao lado do botão Salvar (também na proposta).
- **Ações direto na lista de Pedidos**: botões **WhatsApp** e **Mover para a próxima etapa** em cada pedido em aberto, com **Desfazer** por alguns segundos. Selo **Atrasado** quando a entrega já passou.
- **Clientes**: botão **WhatsApp** em cada cliente e telefones formatados, como (11) 99999-0001.
Correções:
- Na lista de Pedidos, a data de entrega não fica mais por cima do valor que falta receber.
- No Painel, o quadro de lucro do mês não corta mais a porcentagem.
- No novo pedido, o campo “WhatsApp do cliente novo” só aparece quando o nome digitado não é de um cliente cadastrado.

## 1.6.2 — 07/12/2026
- Usuários: no celular, a tabela de permissões estourava a largura da tela (cortava a coluna Consulta e empurrava o menu de baixo e o botão + para fora). Agora, no celular, você escolhe o nível e vê a lista do que ele pode fazer; no computador a tabela continua, com rolagem lateral se precisar.
- Cadastro de usuário: abaixo do nível aparece “Ver o que este nível pode fazer”, que muda ao trocar o nível.
- Proteção geral: nenhuma tabela ou conteúdo largo estica mais a página no celular.

## 1.6.1 — 05/12/2026
- Correção: no celular, escolher uma opção no menu **Mais** voltava para o Painel. Agora abre a tela escolhida, e o botão voltar do celular retorna à tela anterior.

## 1.6.0 — 05/12/2026
- **Contas a receber com vencimento**: cada pedido é dividido em parcelas pela condição de pagamento (ex.: “50% no pedido e 50% na entrega” vira sinal na data do pedido e restante na data de entrega). O pedido mostra cada parcela como paga, a vencer ou vencida, e o campo de pagamento já vem com o valor da próxima parcela.
- Painel: card **Contas a receber** (pela data de vencimento) e indicador de **recebimentos vencidos**. Financeiro: lista completa de contas a receber. Em Pedidos, o filtro “A receber” fica em ordem de vencimento.
- **Lucro por pedido**: o pedido mostra o custo estimado (insumos, mão de obra e outros custos dos produtos, mais a taxa de cartão) e o lucro em reais e em %. Itens sem produto cadastrado aparecem avisados, sem custo. O Painel mostra o lucro estimado dos pedidos do mês.
- **Aniversariantes da semana** no Painel, com botão **Mandar parabéns** pelo WhatsApp; na lista de Clientes, quem faz aniversário nos próximos 7 dias ganha um selo 🎂.

## 1.5.1 — 05/12/2026
Correções:
- Proposta com “Entrega no endereço do cliente”: o endereço do cliente volta a ser preenchido sozinho.
- “Aprovar e gerar pedido” agora leva para o pedido o tipo de entrega, o endereço e a condição de pagamento, e já calcula a data de entrega pelo prazo combinado (ex.: “1 semana”, “10 dias úteis”).
- O pedido ganhou os campos Entrega, Endereço de entrega e Condições de pagamento.
- Clientes com o mesmo nome aparecem na lista com o WhatsApp (ou a cidade) ao lado, para escolher o certo; o sistema não cadastra mais um cliente repetido nesse caso.
- Ao excluir um pedido, os pagamentos dele também são excluídos (o botão avisa quantos); ao excluir pedido, proposta ou produto, a arte e as fotos que ninguém mais usa são apagadas.
- Arte trocada ou removida, e imagens enviadas sem salvar, não ficam mais ocupando espaço.
- Imagens guardadas com cerca de 220 KB (antes até 700 KB): cabe cerca de 3 vezes mais no plano gratuito.
- Mensagens de erro antigas (“Abra pelo Claude…”) trocadas por avisos atuais.

## 1.5.0 — 04/12/2026
Melhorias para usar pelo celular:
- Ícones no menu de baixo e no menu lateral; “Mais” virou uma grade de atalhos.
- Botão redondo **+** no canto da tela para cadastrar (pedido, proposta, cliente, produto etc.).
- Telas de cadastro ocupam a tela inteira no celular, com o botão **Salvar** grande e as outras ações numa fileira só.
- O botão **voltar** do celular fecha a janela aberta em vez de sair da tela.
- Campo **Cliente** com busca: digite o nome e escolha da lista; se for alguém novo, ele é cadastrado ao salvar.
- Itens com rótulos e botões **−/+** para a quantidade.
- Pedido: situação em botões de toque e atalho “Mover para a próxima etapa”.
- Botão **WhatsApp** na proposta (envia o texto da proposta) e no pedido (avisa o cliente sobre a situação).
- Pode ser instalado como aplicativo: no celular, “Adicionar à tela inicial” cria o ícone da Estampas e abre sem a barra do navegador.

## 1.4.0 — 03/12/2026
- **Catálogo**: produtos com até 8 fotos, frase curta, descrição completa, materiais, medidas, cores, prazo de produção, pedido mínimo e cuidados. Botão para copiar o texto e mandar pelo WhatsApp.
- **Ordem do menu**: cada usuário organiza o menu do seu jeito em Meu perfil (link “Organizar menu”). No celular, os 4 primeiros vão para a barra de baixo.

## 1.3.0 — 03/12/2026
- Versão do sistema exibida no Painel e na tela de login.

## 1.2.0 — 03/12/2026
- Usuários com níveis de acesso (Administrador, Gestor, Vendas, Produção, Consulta), aplicados nas telas e nas regras do banco.
- Área **Meu perfil**: nome, telefone, cargo, foto, tema da tela e troca de senha.

## 1.1.0 — 02/12/2026
- Site publicado no GitHub Pages com login e dados no Firebase (plano gratuito).
- Restauração de backup (.json).

## 1.0.0 — 02/12/2026
- Primeira versão: Painel, Pedidos, Propostas com PDF, Clientes, Produtos e preços, Estoque, Compras, Financeiro, Fornecedores e Empresa e dados.
- Identidade visual com o logo e as cores da Estampas de A a Z.
