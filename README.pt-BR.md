# RO Survivors: versão para navegador

[繁體中文](README.md) · [English](README.en.md) · [Español](README.es.md) · **Português (Brasil)** · [日本語](README.ja.md)

RO Survivors é um jogo de ação e sobrevivência inspirado em *Ragnarok Online*. Escolha uma classe, enfrente ondas de monstros e selecione habilidades ao subir de nível. Esta versão roda no navegador. Você pode jogar sozinho como convidado, sem instalar nada nem criar conta.
Qualquer pessoa pode hospedar a própria cópia. Os saves podem ser exportados e importados, então você leva o progresso com você e não o perde se um servidor fechar.

**[Jogar agora](https://ro.philforge.com/)**

**[Entrar no servidor do Discord](https://discord.com/invite/gnExqbfnj)**

## Saves

Em outros sites que hospedam o jogo, você também pode [entrar com uma conta oficial](#usar-contas-oficiais-em-outros-sites) e compartilhar progresso, amigos e clã com o site principal. Para manter contas e progresso no seu próprio banco de dados, veja [Contas e saves na nuvem próprios](#contas-e-saves-na-nuvem-próprios).

- A tela inicial tem as abas Convidado, Entrar e Cadastro. Novos jogadores se cadastram com email, senha e um código recebido por email. Depois de entrar, o save na nuvem é o principal. Entre com o mesmo email em outro dispositivo para continuar. Se só o dispositivo tiver progresso novo, ele é enviado automaticamente. Se os dois mudaram, o jogo tenta fazer backup do progresso local no Histórico de saves e depois carrega o da nuvem, mesmo que o backup falhe. O progresso que não foi enviado pode ser perdido. [Guia de saves na nuvem (em chinês)](docs/cloud-save.md)
- Vender equipamentos, refinar, concluir uma fase e pegar itens em uma fase solo que pode ser retomada iniciam a sincronização na hora. Mudanças seguidas são enviadas juntas. Antes de trocar de dispositivo, confira na seleção de personagem se o progresso foi sincronizado.
- No mesmo navegador, o convidado e cada conta têm seus próprios personagens, armazém, progresso e Histórico de saves. Mudar para Convidado pausa a sincronização. Voltar para Entrar retoma a sessão se ela ainda for válida. Em dispositivos compartilhados, saia da conta antes de ir embora.
- **Transferir progresso de visitante**: entre na conta de destino e abra Save na nuvem → Transferir progresso de visitante. Confira os personagens dos dois lados e a conta de destino. Só depois da confirmação o jogo faz backup do progresso antigo e substitui todo o save da conta. O save de convidado é mantido, e personagens e itens não são combinados.
- Limpar os dados do site apaga os saves locais. Cada navegador e dispositivo tem os seus.
- **Exportar e importar**: escolha Exportar save para ver os personagens e equipamentos e depois Baixar JSON para guardar o arquivo. Escolha Importar save para abrir um JSON e ver o conteúdo. O progresso atual só é substituído quando você confirma Fazer backup e importar. Nada é baixado sozinho durante a importação. No final, você pode baixar um backup do save anterior.

<img width="255" height="114" alt="Botões de save na seleção de personagem" src="https://github.com/user-attachments/assets/152c29d4-9e0c-4f1f-89d8-9cedfa9b5d68" />

## Como jogar

1. Abra a página, espere carregar e comece o jogo. Escolha uma classe e crie um personagem.
2. Na Praça da Fonte de Prontera, chegue perto do Capitão da Expedição e converse com ele.
3. Escolha a primeira fase, Campo de Prontera. Use o botão de partir ou a barra de espaço e confirme a dificuldade. As fases normais, incluindo T3 e T4, têm velocidade 1×, 2× ou 3×. Em batalhas solo você pode mudá-la a qualquer momento.
4. Ataques e habilidades são automáticos. Mova-se para desviar dos monstros e escolha quais habilidades aprender ou melhorar ao subir de nível.

Para ocultar ou mostrar o escudo, abra a aba de aparência do personagem, escolha Escudo e toque no olho no canto superior direito da prévia. Cada personagem lembra a opção, mesmo ao trocar de escudo. Ao mostrar de novo, o visual aplicado antes é mantido. Ocultar não afeta defesa, cartas, habilidades de escudo nem armas da mão esquerda.

## Conteúdo do jogo

- **Carteiro do Portão Sul**: ande para baixo e para a direita a partir do vendedor de armas para ler avisos e cartas de eventos. Convidados podem ler o correio público. Com uma conta, você pode abrir Contato para escrever, ler respostas e receber anexos. O ponto de exclamação indica cartas não lidas ou recompensas pendentes. As marcas de lido e excluído do correio público são compartilhadas entre os personagens do mesmo save e entram nos backups e no save na nuvem.
- **Cavalaria de Glast Heim 1F**: expedição do capítulo 2 (`gl_knt01`, tier 4, nível 68–72). Jogue sozinho, ou em um grupo normal ou rápido de 2 ou 3 no Portão Sul. Cada membro precisa ter derrotado o Caçador das trevas com esse personagem em uma expedição normal do Biolab e ter pelo menos 580 de pontuação de equipamento. Em grupo, cada um recebe uma cópia dos equipamentos (tier 4, nível de item 72) e das cartas coletadas. Sussurro Gigante, Raydric Poderoso e Ilusão das Trevas aparecem aos 3, 6 e 9 minutos. A rara Alice tem 20% de chance de aparecer aos 4:30, no máximo uma vez por partida. Se alguém ainda não a tiver, derrotá-la dá uma única chance fixa de 1% de soltar o ovo, também no Fácil. Se o ovo for coletado, todos os que não têm Alice podem chocá-lo na tela de resultados e levá-la pela aba de mascotes. Ao ver as lanças ilusórias, ande para o lado até ficar entre duas linhas de aviso. Na Chuva de Meteoros, sete meteoros caem em você e ao redor, então saia dos círculos. Com chefes reforçados, Ilusão das Trevas também usa lanças em cruz. Ande na diagonal até um espaço livre. Esta fase tem [sete cartas (em chinês)](docs/knights-hall-cards.md).
- **Prisão de Glast Heim 2F**: a expedição depois da Cavalaria (`gl_prison1`, tier 4, nível 72–76). Jogue sozinho, ou em um grupo normal ou rápido no Portão Sul. O personagem precisa ter derrotado Ilusão das Trevas na Cavalaria 1F e ter pelo menos 610 de pontuação de equipamento. A batalha acontece no salão central das celas, a partir da entrada sul. Prisioneiro Esqueleto, Prisioneiro Zumbi, Injustiça, Rybio, Phendark e Zealotus usam as animações originais em oito direções e os sons disponíveis no cliente. Mosca Caçadora e Cãibra reaproveitam imagens existentes com valores próprios desta fase, e os mesmos monstros de outros mapas não mudam. As versões chefe de Rybio e Injustiça aparecem aos 3 e 6 minutos, e a MVP Zealotus aos 9. Ela varre com o chicote os 45 graus à frente, em qualquer sentido, e lança correntes finas em oito direções aleatórias com a dança das correntes. Com chefes reforçados, ela também se teletransporta para perto de um jogador. As imagens das correntes e os sons do chicote e das correntes vêm do cliente original. Os equipamentos não repetem os da Cavalaria. Eles trazem tipos raros em outros mapas de tier 4: espadas, lanças e machados de uma mão, chicotes, instrumentos, revólveres, livros e dez itens de cabeça do meio e de baixo. Os que caem aqui são de tier 4, e os atributos de habilidade podem ser de segunda classe. Zealotus solta um chicote especial. Mosca Caçadora e Cãibra mantêm as cartas que já tinham. Os outros seis monstros soltam suas cartas originais. Veja as [cartas da Prisão 2F (em chinês)](docs/glast-prison-cards.md).
- **Aliza**: quando Alice chega a 910 de intimidade (Leal), a Cuidadora de Mascotes da Praça da Fonte ou do Portão Sul pode evoluí-la. Você mantém Alice e a intimidade dela. Aliza começa com 250. Quando Leal, dá +2 de armadura, −2% de dano recebido e +6% na cura de habilidades e carne. Em grupo vale o bônus de quem usa a habilidade, para si e para os aliados. A regeneração natural e o roubo de vida não mudam.
- **Refino contínuo**: convidados e jogadores com conta podem usar o ferreiro da Praça da Fonte ou do Portão Sul. Filtre os equipamentos por classe, habilidade e parte da armadura. O alvo inicial é o limite seguro de +4. Para +5 ou mais, é preciso escolher e confirmar, porque uma falha destrói o equipamento com suas cartas e joias. Parar, trocar de equipamento, fechar a janela ou mudar de aba interrompe as próximas tentativas. Os resultados já obtidos são mantidos. Contas na nuvem também param se ficarem offline ou se outro dispositivo assumir.
- **Teste de habilidades**: fale com o bibliotecário na Praça da Fonte. Sozinho, escolha uma habilidade, um Poring ou um grupo, cinco tipos de itens de baú e 15 melhorias comuns. Depois de cinco minutos, você pode copiar o relatório de dano. Seus equipamentos e talentos contam. Não há EXP nem itens, e nada é gravado no save local ou na nuvem. Dá para voltar à praça pelo menu de pausa, e uma expedição inacabada é mantida.
- **Masmorra especial**: este NPC fica entre o Capitão da Expedição e a Anfitriã do Festival, no lado direito da Praça da Fonte.
- **Grande expedição · Senhor das Trevas (versão de teste)**: escolha Grande expedição no NPC Masmorra especial para ir sozinho. Em grupo, o líder a define como destino no Portão Sul, o que abre a quarta e a quinta vaga. Dá para partir quando todos estiverem prontos, mesmo que só haja o líder. As expedições normais continuam para um a três jogadores. Escolha 10 melhorias e enfrente o Senhor das Trevas direto. O teste não dá EXP, itens nem conta como vitória em Glast Heim, e a batalha não é salva.
  - **Dificuldade fixa para cinco**: de um a cinco jogadores têm 5 minutos em velocidade 1×. O chefe tem 2 milhões de HP, 200 de ataque base e um escudo de 80 mil. Antes da redução, o golpe pesado causa 440 de dano, a onda em toda a arena causa 160 a cada jogador e a explosão sombria por não quebrar o escudo causa 520 a cada jogador.
  - **Grupos de quatro ou cinco**: o tanque começa na frente e os outros dos dois lados. Aliados próximos ficam mais transparentes, e as habilidades deles mostram só o movimento de conjuração. Você continua vendo seus efeitos e números de dano.
  - **HP dos aliados**: no celular e em grupos de quatro ou cinco, a lista é compacta. A cor atrás do nome mostra o HP restante e diminui da direita para a esquerda. Fica verde com boa saúde, amarela com 60% ou menos e vermelha com 30% ou menos. A barra sobre cada personagem usa as mesmas cores. O HP recém-perdido fica vermelho por um instante, e uma moldura dourada marca o alvo do chefe. Quando alguém cai, a linha mostra o progresso do resgate.
  - **Postura de tanque**: qualquer classe pode marcá-la antes de partir sozinha, ou na janela do grupo antes de apertar Pronto. Ela começa desligada. Você causa 20% menos dano, recebe 15% menos e gera ameaça ×5. A lista de membros mostra quem a usa. Para mudar, cancele o Pronto. Vale só para esta expedição.
  - **Espadachim, Cavaleiro e Templário** começam com Provocar e Vigor. Um acerto de Provocar prende o chefe por 5 segundos e desvia para você o golpe pesado que ele estiver preparando. A ameaça é ×3 durante Vigor. Um Templário com escudo também tem Bloqueio, e cada bloqueio soma ameaça igual a 10 vezes o dano bloqueado.
  - **Ferreiro**: Grito de Guerra prende o chefe por 5 segundos, pode desviar um golpe pesado e dá ameaça ×3. Enquanto Aumentar Capacidade de Carga reduz o dano, a ameaça é ×5. Se os dois valerem, conta o maior.
  - **Monge**: começa com Combo Quádruplo. Acertos de Combo Quádruplo e Combo Final geram ameaça ×3. Todos os bônus de classe multiplicam com a Postura de tanque.
  - A onda atinge todos os jogadores vivos, então fique perto de quem cura. As classes de Noviço começam com Curar e os Alquimistas com Arremessar Poção.
  - Concentrem os ataques no escudo quando ele aparecer. Se quebrar em 10 segundos, o chefe fica atordoado por 5 segundos. Caso contrário, todo o grupo sofre uma explosão sombria.
- **Defesa do Acampamento Goblin**: minijogo de defesa de torres no NPC Masmorra especial, disponível na Praça da Fonte e no Portão Sul. Os goblins atacam por dois caminhos. Defenda o acampamento por cerca de cinco minutos com até oito combatentes. Leve qualquer personagem do mesmo save. Atributos, equipamentos, refinos, cartas e talentos são convertidos em valores de defesa, e mercenários com valores fixos cobrem as classes que faltam. A classe define função, custo, quantidade de bloqueios e alcance. Dá para ganhar até três estrelas. Não há EXP nem itens. O melhor resultado e a última equipe ficam só neste dispositivo e não vão para a nuvem. Regras e valores estão em `standalone-tower-defense-rules.js`.
- **Formigueiro Infernal**: o NPC Masmorra especial do Portão Sul de Prontera oferece dois eventos. Por enquanto, os dois são contra a rainha, Maya. O **chefe mundial** abre aos 30 minutos de cada hora. Todos lutam contra o mesmo chefe em um mapa, com até 100 jogadores por mapa, sozinhos ou com o grupo inteiro no mesmo mapa. O **chefe de masmorra** abre a cada hora cheia, e cada jogador ou grupo luta no próprio mapa. HP, rankings e recompensas são separados.
- **Festival da Neve de Lutie**: a fase de Natal que vem depois do Festival das Lanternas. Fale com o Papai Noel, à direita da Anfitriã do Festival na Praça da Fonte ou no Portão Sul, para abrir presentes, ver a coleção, pendurar uma meia dos desejos ou partir. Com a meia pendurada, Garm sempre aparece, assim como em grupo. É de tier 4 (nível 68–72), um passo acima do Biolab, e solta equipamentos de tier 4. Não exige pontuação de equipamento e aceita grupos. Usa o campo, os monstros e a música originais de Lutie, com neve, nevascas e chão congelado. Sete chefes têm ataques próprios, e o raro Garm pode aparecer depois do Stormy Knight. Os presentes dos chefes trazem 28 trajes de Natal originais. Veja o [documento de design (em chinês)](docs/christmas-festival-design.md).
- **Classes expandidas**: Taekwon, Ninja e Justiceiro podem ser escolhidos ao criar um personagem.
- **Torre sem Fim**: depois da história do Castelo de Prontera, Ninja e Justiceiro podem entrar após o despertar, e Taekwon pode virar Mestre Taekwon ou Espiritualista. As outras classes também precisam da segunda classe. Cada personagem derrota os MVPs das fases em ordem, e cada um abre 10 andares.
- **As habilidades avançadas de segunda classe** são liberadas uma a uma. Depois de escolher uma especialização, coloque pelo menos um ponto no nó roxo da habilidade para ela aparecer nas cartas de expedição. Retirar o último ponto a remove das novas expedições. Ao retomar uma partida, as habilidades e melhorias já obtidas são mantidas.
- **O bônus de dano de habilidade** vale no solo, em grupo, no PvP, em duelos e em outros modos que usam o mesmo cálculo de dano. Habilidades de segunda classe começam com 5% e ganham 2 pontos percentuais por carta daquela habilidade, até 25%. As avançadas começam com 10% e ganham 4 pontos por carta, até 50%. As duas chegam ao limite na décima carta. Habilidades de primeira classe e cura seguem as regras originais.

### Enviar correio para todos os jogadores

Adicione uma carta a [mail.json](ro-survivors-frontend-2026-12-02/mail.json) no formato existente e publique o site. Os jogadores a veem ao entrar no Portão Sul ou reabrir a caixa de correio. Mantenha as cartas antigas para que possam ser relidas. Cada carta precisa de um `id` único e permanente (letras minúsculas sem acento, números e hífens). Mantenha o mesmo `id` ao editar. As datas usam `YYYY-MM-DD` e definem a ordem. Uma data futura também aparece na hora. `title` e `body` são texto simples. Se faltar o idioma do jogador, são usados o inglês e depois o chinês tradicional.

O arquivo é público, então não inclua dados pessoais nem mensagens privadas. O correio público não tem anexos.

### Correio dos jogadores e recompensas

Entre na conta, encontre o Carteiro no Portão Sul e escolha Contato para escrever ao administrador. O assunto pode ter 80 caracteres e a mensagem 2.000, com até 5 cartas por minuto. As respostas chegam à caixa de correio do jogo na mesma conta. Atualize a lista para ver novas respostas e cartas. Ela mostra o que foi lido e recebido. Aperte Receber para colocar na conta as cartas, os minérios de refino e os pontos Kafra. Não envie senhas nem códigos de acesso.

Convidados não podem enviar cartas nem receber recompensas. Nos sites de terceiros que usam contas oficiais, o jogador é levado ao site oficial. Cartas privadas, respostas e registros de recebimento ficam no serviço de contas e não são exportados com o save. Restaurar um save anterior ao recebimento substitui o armazém e não permite receber de novo. Este recurso precisa do serviço de contas. Publicar só o site estático não ativa o correio privado.

## Amigos

Entre na conta e abra Amigos na seleção de personagem, na Praça da Fonte ou no Portão Sul para definir seu ID de jogador. Envie um convite com o ID completo da outra pessoa, ou toque no nome de um personagem no Portão Sul. Depois de aceito, todos os personagens das duas contas compartilham a amizade.

No alto de Amigos, aperte Definir nome ou Alterar nome, digite de 1 a 24 caracteres e salve. Todos os personagens da conta usam esse nome, e outros jogadores podem ter o mesmo. Alterá-lo não muda o ID nem os nomes dos personagens. Amigos offline continuam mostrando nome e ID. Quem não tem nome mostra só o ID.

## Clãs

Abra Clã na seleção de personagem, na Praça da Fonte ou no Portão Sul. No computador, aperte **Alt+G**. No celular, na Praça da Fonte, entre por Amigos. Todos os personagens de uma conta ocupam uma só vaga. Um clã começa com 12 vagas e pode chegar a 16 com a pesquisa.

A aba Membros mostra o cargo de cada um, com o personagem e o local atuais ou a última vez online (horário de Taiwan). Sem horário registrado, mostra o último personagem usado.

Toque na linha de um membro para ver o ID, o último personagem e as opções de gestão que você tem. Aperte Mensagem privada à direita para falar com um membro online ou ler mensagens antigas, mesmo sem serem amigos. Mensagens não lidas colocam um ponto vermelho na entrada do clã e na aba Membros.

Sites com [histórico de chat (em chinês)](docs/cloud-save.md#聊天紀錄) guardam as últimas 100 mensagens do clã. Cada membro só vê as enviadas desde a entrada atual. Amigos e Clã → Membros usam a mesma janela de mensagens privadas, que guarda as últimas 100 com cada jogador. Você pode lê-las depois de recarregar, reconectar ou trocar de dispositivo, mesmo com a outra pessoa offline. Os administradores do servidor podem ler o que foi guardado. As mensagens privadas ficam guardadas enquanto vocês forem amigos ou do mesmo clã. Quando as duas relações acabam, o servidor apaga a conversa. Mensagens temporárias enviadas ao tocar em um personagem no Portão Sul ou com /w não são guardadas.

Convidados podem entrar na conta pela janela do clã. O jogo sai do personagem convidado, sincroniza a conta na seleção de personagem e volta para a janela. Se você ainda não tiver ID de jogador, pode defini-lo ali.

- **Criar um clã**: conclua o Tutorial de criação em Clã, no Portão Sul, para receber um Emperium. Escolha um emblema, digite um nome de 2 a 16 caracteres e confirme para gastá-lo. Digitar `/guild "nome do clã"` no chat do Portão Sul já preenche o nome. Restaurar um personagem não dá outro Emperium.
- **Renomear**: só o líder pode digitar um novo nome de 2 a 16 caracteres em Clã → Informações → Renomear clã. A primeira vez é grátis e imediata. As seguintes exigem 5 dias de intervalo, e passar a liderança não reinicia o prazo. Progresso, membros, emblema, avisos e chat são mantidos. O nome antigo fica livre, e os cercos encerrados mantêm o nome da época.
- **Nível do clã**: todos os membros compartilham a EXP. De Lv.1 para Lv.2 são 50 pontos, e cada nível seguinte custa o dobro: 100, 200, 400 e 800. O máximo, Lv.6, exige 1.550 no total. Cada conta pode registrar presença uma vez por dia em Clã → Informações para ganhar 5 pontos. O dia vira à meia-noite em Taiwan. Cada expedição concluída e sincronizada com a nuvem dá 1 ponto, até 5 por conta por dia, somando todos os personagens e clãs. Aperte “！” ao lado do nível para ver as fontes e o total de hoje. No cerco, cada captura do castelo ao quebrar o Emperium dá 10 pontos e cada inimigo derrotado dá 1, sem precisar ficar até o fim. O bônus inicial do dono e o da defesa final não dão EXP.
- **Pesquisa**: abra Clã → Pesquisa para ver a [árvore compartilhada (em chinês)](docs/guild-design.md#公會研發樹). A partir do Lv.3 cada nível dá 1 ponto, 4 no total no Lv.6. Cada melhoria custa 1 ponto. Só o líder pode confirmar, e o ponto não é devolvido. A expansão dá 1 vaga por nível, até 4. Chamado de Emergência, Vida do cristal e Recuperação do cristal têm 1 nível cada. A pesquisa de monstros ainda não está disponível. A pesquisa não gasta mérito.
- **Habilidades do clã**: o líder pode marcar Usar habilidades do clã para um cargo em Clã → Cargos. O líder e os membros autorizados podem usar Chamado de Emergência em Situação durante um cerco para reviver na hora os membros caídos. O clã inteiro tem 1 uso por batalha.
- **Emblemas**: escolha entre 20 modelos prontos ao criar o clã. A partir do **Lv.2**, o líder pode apertar Enviar imagem, escolher um PNG, JPG, WebP ou BMP de até 5 MB, arrastar e ajustar o zoom, conferir o emblema de 64 × 64 e a etiqueta de 20 × 20 e apertar Aplicar. As trocas seguintes ficam em Clã → Informações → Trocar emblema, com Enviar para análise. O emblema atual continua até a aprovação, e um clã novo mostra antes o modelo pronto. O motivo de uma recusa aparece em Informações. Abaixo do Lv.2, a imagem antiga e o registro de análise são mantidos e o modelo pronto é mostrado. Ao atingir o nível, a imagem aprovada volta. A partir do Lv.2, salvar um modelo pronto vale na hora e cancela a imagem em análise. O arquivo original fica no seu dispositivo. O jogo só recebe o recorte de 64 × 64 em WebP sem perdas, com todas as cores e transparências.
- **Melhorias do cristal**: cada lado custa 1 ponto, pode ser pesquisado em qualquer ordem e os efeitos se somam enquanto vocês tiverem o castelo. Vida do cristal, à esquerda, dá +10% de HP máximo ao Emperium. Recuperação do cristal, à direita, aumenta a recuperação padrão de 1% para 2% por vez.
- **Entrar**: Entrar em um clã mostra emblema, nível e membros / vagas. Aperte Pedido de entrada para enviar. A lista vai do maior para o menor nível e, no mesmo nível, mostra antes os mais novos. Você também pode ordenar por Mais recentes, digitar o nome completo ou aceitar um convite.
- **Analisar pedidos**: em Clã → Membros → Pedidos e convites, quem pode recrutar pode mandar mensagem a um candidato online ou ver os equipamentos do personagem atual dele. O candidato pode responder em Clã → Pedidos e convites. Essa conversa só existe na aba atual e some ao recarregar ou quando o pedido termina.
- **Convidar**: quem pode recrutar vê Convidar para o clã ao tocar no Portão Sul em um jogador sem clã que pode receber convites. Também pode convidar pela lista de amigos ou digitar um ID de jogador em Membros.

### Cerco de Prontera

Abra Clã → Informações e aperte Cerco à direita do nome. Por padrão, uma batalha começa a cada hora cheia. O horário real, a abertura, o HP, o dano e a pontuação seguem a configuração do servidor mostrada em Situação. O servidor calcula dano, redução, esquiva, cura e recargas. Ataques de vários golpes são resolvidos juntos. Para efeitos especiais, veja as [regras do cerco (em chinês)](docs/guild-design.md#同場公會戰).

**O mérito do clã** é de todos os membros e se acumula entre batalhas. Quebrar o Emperium dá 5 pontos, derrotar um inimigo dá 1, e o clã dono do castelo no final recebe mais 100. Situação mostra o que foi ganho na batalha. Depois de um final normal, o mérito disponível e o total aparecem acima do botão Cerco. Ele continua acumulando com o clã no nível máximo. Batalhas canceladas não dão mérito.

**A pontuação do ranking** só decide o dono daquela batalha. Os bônus por começar com o castelo e por defendê-lo no final não viram mérito. Se o último defensor e o dono final forem diferentes, o defensor recebe os pontos do ranking e o dono recebe o mérito extra.

### Capitão da Expedição e grupos de três

- Fale com o Capitão da Expedição no Portão Sul para escolher Expedição solo, Grupo ou Grupo rápido. No solo você usa suas fases, dificuldade, desbloqueios e save inacabado de sempre e volta ao Portão Sul no final. Se estiver em um grupo, ele pergunta antes se você quer sair.
- No grupo rápido basta escolher o mapa. A dificuldade é Normal e a velocidade 3×. Ele parte assim que houver três jogadores, ou quando dois esperarem 30 segundos.
- Toque no nome de um jogador no Portão Sul para convidá-lo para o grupo ou mandar mensagem privada. Ele entra se aceitar com o personagem atual em até 60 segundos. Se você não tiver grupo, um é criado antes.

## Publicar sua própria cópia com um fork

Dá para fazer tudo no site do GitHub: crie um fork, configure o GitHub Pages e execute o Auto Sync uma vez. Siga todos os passos no **seu próprio fork**.

### 1. Crie seu fork

1. Aperte **Fork** no canto superior direito. Em **Owner**, escolha sua conta. Você pode manter ou mudar **Repository name**.
2. Deixe **Copy the main branch only** marcado e aperte **Create fork**.

![Botão Fork no canto superior direito de um repositório do GitHub](https://docs.github.com/assets/cb-34352/images/help/repository/fork-button.png)

### 2. Configure o GitHub Pages

1. No alto do seu fork, aperte **Settings** e depois **Pages** no menu da esquerda.
2. Em **Build and deployment**, abra o menu **Source** e escolha **GitHub Actions**.

![Aba Settings no alto de um repositório do GitHub](https://github.com/user-attachments/assets/d8148cc3-a834-4b39-905b-039ae3b50829)

### 3. Faça a primeira publicação

Aperte **Actions** no alto do seu fork. Se o GitHub avisar que os workflows não estão ativados, aperte o botão para ativá-los.

![Aba Actions no alto de um repositório do GitHub](docs/images/github-actions-tab.png)

1. Escolha **Auto Sync** à esquerda. Se aparecer desativado, aperte **Enable workflow**.
2. Aperte **Run workflow**, deixe `main` em **Branch** e aperte **Run workflow** no menu.
3. Ao terminar, começa **Deploy RO Survivors to GitHub Pages**. Abra-o em Actions e espere a marca verde em **deploy**.

![Auto Sync à esquerda na página Actions](docs/images/github-enable-workflow.png)

### 4. Abra seu jogo

Depois da publicação, volte para **Settings → Pages** e aperte **Visit site**.

Se você manteve o nome do repositório, o endereço é `https://sua-conta.github.io/ro-survivors-github-page/`. Se mudou, a última parte é o novo nome.

![Endereço publicado e botão Visit site no GitHub Pages](https://github.com/user-attachments/assets/61e44a0a-001b-435a-8226-959319f3d812)

Sites HTTPS com a configuração padrão permitem jogar como convidado ou [entrar com contas oficiais](#usar-contas-oficiais-em-outros-sites). Se o seu fork for antigo, atualize-o antes. Não é preciso pedir para entrar em uma lista de permissões.

### Como atualizo depois?

Com o Auto Sync ativado, ele verifica mais ou menos a cada 20 minutos, embora o GitHub possa atrasar. A `main` do projeto só contém versões lançadas. Quando sai uma nova, o Auto Sync atualiza a sua `main` e publica de novo. Para atualizar já, vá em **Actions → Auto Sync → Run workflow**, mantenha `main` e execute. Você também pode apertar **Sync fork → Update branch** em **Code**, e o site é publicado sozinho.

Para personalizar sua cópia, edite a `main` diretamente e ela é publicada automaticamente. Quando sair uma nova versão, o Auto Sync faz o merge como o Sync fork. Se houver conflito com suas mudanças, ele para e avisa no registro. Ele nunca as sobrescreve.

### Usar seus próprios arquivos

Coloque imagens, sons e outros arquivos em [`custom-assets/`](custom-assets/) no caminho original, como `custom-assets/cards/4001.png`. Eles são aplicados e publicados quando você faz push. Não é preciso reempacotar nada, e não há conflito com o Auto Sync. Se você editar arquivos em `assets/` diretamente, algumas telas continuarão mostrando as imagens antigas. Para adicionar arquivos ou mover mudanças antigas, veja o [guia de arquivos próprios (em chinês)](docs/custom-assets.md).

<details>
<summary>Já tem um fork antigo? Atualize antes a ferramenta de sincronização</summary>

No seu fork, vá em **Code**, aperte **Sync fork → Update branch** e execute o Auto Sync como no passo 3. A versão atual publica direto da `main`, então não é mais preciso dar permissão de publicação à branch `published`. Você pode mantê-la ou apagá-la.

As versões antigas verificavam a cada 6 horas. O intervalo de 20 minutos começa depois da atualização.

![Menu Sync fork acima da lista de arquivos de um fork](docs/images/github-sync-fork.png)

Se suas mudanças causarem conflito, resolva-o primeiro. Não as descarte com **Discard commits**. Veja o [guia de publicação e sincronização (em chinês)](docs/ci-publication.md).

</details>

### Solução de problemas

- **Não aparece Run workflow**: confira se Actions está ativado e se **Auto Sync** está selecionado à esquerda.
- **A publicação falhou**: abra a execução com falha para ver o motivo. Corrija e execute de novo **Auto Sync → Run workflow**. Se a mensagem disser que a branch `published` não pode publicar, seu fork ainda tem a ferramenta antiga. Atualize-a uma vez como explicado acima.
- **O Auto Sync falhou com `without workflows permission`**: seu fork ainda tem a ferramenta antiga, e esta versão mudou arquivos de workflow que ela não consegue atualizar. Toda execução agendada vai falhar. Aperte **Sync fork → Update branch** uma vez como explicado acima.
- **O Auto Sync avisa que a configuração de automação mudou** (「更新了自動化設定」): o GitHub não deixa um processo automático atualizar arquivos de workflow por você. Vá em **Code → Sync fork → Update branch** uma vez.
- **O Auto Sync diz que espera por você** (「等待你處理」): quando uma versão precisa de você por causa de um conflito ou de uma mudança de workflow, ele falha e avisa uma única vez. As execuções seguintes terminam bem e lembram no resumo. Ele volta ao normal depois do **Sync fork**.
- **O site mostra 404 por um tempo**: confira se o deploy terminou bem, espere alguns minutos e abra por **Settings → Pages → Visit site**.

Para outros casos, veja o [guia de publicação e sincronização (em chinês)](docs/ci-publication.md).

## Usar contas oficiais em outros sites

1. Escolha Entrar no site. O cadastro e a troca de senha podem ser feitos no [site principal](https://ro.philforge.com/).
   - **Pela tela inicial do celular**: escolha Entrar com RO Survivors e abra o acesso oficial. Confira se o endereço é `ro.philforge.com` e se o endereço do site e o número de pareamento de seis dígitos são iguais nos dois lados. Depois digite email e senha. O número serve só para comparar. Não é preciso digitá-lo nem esperar um email. Não use um link de acesso enviado por outra pessoa.
   - **Método alternativo**: pela tela inicial também dá para escolher Entrar com código por email. Receba-o no email da conta oficial e digite-o no jogo. Não passe o código ao dono do site nem a mais ninguém.
   - **Em um navegador comum**: escolha Entrar com RO Survivors. Confira se a nova janela mostra `https://ro.philforge.com/authorize.html` e digite email e senha. Se o navegador bloquear o pop-up, use o código por email.
2. Confira o endereço do site, leia as permissões e os riscos, marque que você os entende e permita o acesso. Se entrou com senha pela tela inicial, feche a página oficial quando aparecer Acesso concedido e volte ao jogo. Não recarregue o jogo durante o pareamento.
3. Depois da sincronização, você pode usar personagens, amigos, mensagens privadas e clã do site principal. Os personagens de convidado do site são mantidos. Para substituir o progresso da conta pelo de convidado, exporte um backup antes e use Transferir progresso de visitante.

**Continuar conectado neste navegador** vem marcado. Ao recarregar ou abrir de novo o mesmo site no mesmo navegador, a sessão é recuperada se ainda for válida. Mudar para Convidado pausa a sincronização, e voltar para Entrar a retoma. Para não entrar mais automaticamente, escolha Save na nuvem → Sair naquele site. Antes de sair, confira se o progresso foi sincronizado.

Desmarque em dispositivos compartilhados. Se estiver desmarcado, ou se o navegador bloquear o armazenamento entre sites, a sessão vale só na página atual por até 8 horas. Recarregar, fechar a página ou mudar para Convidado a encerra.

**Em outros sites, digite mensagens privadas só na janela oficial.** Ela abre quando você aperta Mensagem privada em um amigo, membro do clã ou jogador do Portão Sul. No Portão Sul, também dá para digitar `/w` e espaço para escolher alguém, ou `/r` e espaço para responder. O site pode mostrar avisos de não lidas, mas a autorização oficial não permite que ele leia mensagens privadas, rascunhos nem o histórico. Amigos e membros do clã continuam compartilhando as últimas 100 mensagens. As temporárias do Portão Sul não são guardadas.

**Autorize só sites em que você confia.** O dono do site pode alterar a página ou imitar os campos de texto. O site pode ler o que você digita no chat comum dele, no chat público e no canal do clã. Também pode ler e gravar seus saves e agir por você com amigos e clãs, incluindo o que o seu cargo permitir: remover membros, pesquisar, passar a liderança ou desfazer o clã.

Donos de sites podem usar o `cloud-save-config.json` padrão. Sites que já mudaram `allowedOrigins` também podem usar este método. Com um projeto Supabase próprio, jogadores e clãs ficam separados do site principal. [Guia de publicação e testes (em chinês)](docs/cloud-save.md#分站授權)

## Contas e saves na nuvem próprios

Publique antes o jogo com o GitHub Pages. Você precisa do endereço do jogo e de um serviço SMTP que envie emails de verificação. Todos os passos são feitos no navegador. Você só edita um arquivo JSON do seu fork. Não é preciso mudar o código, montar um servidor de jogo nem pedir ao site principal que libere seu domínio.

Depois disso, os jogadores podem se cadastrar por email, entrar, trocar a senha e sincronizar personagens. **As contas e os saves na nuvem ficam no seu projeto Supabase**, então os jogadores do site principal precisam se cadastrar de novo no seu. [Exporte os saves de convidado importantes](#saves) antes de testar.

### 1. Crie um projeto no Supabase

1. Entre no [painel do Supabase](https://supabase.com/dashboard) e aperte **New project**. Escolha uma organização, digite um nome, gere uma senha do banco de dados e guarde-a bem, escolha uma região perto dos jogadores e aperte **Create new project**.
2. Quando o projeto estiver pronto, aperte **Connect** no alto e anote **Project URL** e **Publishable key** para o JSON. A [chave pública](https://supabase.com/docs/guides/getting-started/api-keys#find-your-keys) também está em **Settings → API Keys**.
3. Em **Authentication → [Sign In / Providers](https://supabase.com/dashboard/project/_/auth/providers)**, ative **Allow new users to sign up**, **Confirm email** e o provedor **Email**. Salve.
4. Em **Authentication → [URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration)**, coloque em **Site URL** o endereço completo aberto com **Visit site**, como `https://alice.github.io/ro-survivors-github-page/`, e aperte **Save changes**.

### 2. Crie as tabelas de saves e IDs de jogador

No mesmo projeto, abra **SQL Editor → New query**. Abra os dois arquivos da tabela em ordem, aperte **Copy raw file** no GitHub, cole todo o conteúdo no SQL Editor e aperte **Run**. Quando o primeiro terminar bem, abra outra consulta para o segundo.

| Ordem | Arquivo | O que cria |
| --- | --- | --- |
| 1 | [server/cloud-save.sql](server/cloud-save.sql) | `ro_cloud_saves`, com o progresso das contas |
| 2 | [server/player-profiles.sql](server/player-profiles.sql) | `ro_player_profiles`, com os IDs de jogador |

Em **Table Editor**, escolha `public` e confira se as duas tabelas estão lá. É normal que estejam vazias. Depois abra **Integrations → [Data API](https://supabase.com/dashboard/project/_/integrations/data_api/settings)** e confira se a Data API está ativada e se **Exposed schemas** inclui `public`. O jogo precisa disso para ler e gravar saves.

Os dois SQLs só deixam cada jogador acessar os próprios dados, então mantenha **Row Level Security (RLS)** ativado. Cada um só precisa funcionar uma vez. Não é preciso repetir quando o jogo for atualizado.

### 3. Configure o remetente e os códigos

O [serviço de email padrão](https://supabase.com/docs/guides/auth/auth-smtp) do Supabase só envia para membros da equipe do projeto. Configure seu próprio SMTP para que os outros jogadores recebam os códigos. Projetos gratuitos novos com esse serviço também não podem editar os [modelos de email](https://supabase.com/docs/guides/auth/auth-email-templates).

1. Pegue com seu provedor de email um endereço de remetente, o host SMTP, a porta, o usuário e a senha.
2. No Supabase, abra **Authentication → [SMTP Settings](https://supabase.com/dashboard/project/_/auth/smtp)** e ative **Enable custom SMTP**. Preencha o remetente, o nome que os jogadores verão e os quatro dados do SMTP. Salve.

<details>
<summary>O que preencho se usar o Resend?</summary>

Siga o [guia do Resend para Supabase](https://resend.com/docs/send-with-supabase-smtp) para verificar seu domínio e criar uma API key. Se você verificou `example.com`, preencha isto no Supabase.

| Campo | Valor |
| --- | --- |
| Sender email | `noreply@example.com`, com o seu domínio verificado |
| Sender name | O nome do seu site |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Sua API key do Resend. Digite-a só na configuração SMTP do Supabase |

</details>

Depois abra **Authentication → [Email Templates](https://supabase.com/dashboard/project/_/auth/templates)** e edite e salve os dois modelos abaixo. Os jogadores digitam um código numérico no jogo. Você pode colar o mesmo HTML no **Body** dos dois.

| Modelo | Quando o jogo o usa | Assunto sugerido |
| --- | --- | --- |
| **Confirm sign up** | Cadastro e reenvio do código | Código de cadastro do RO Survivors |
| **Magic link or OTP** | Senha esquecida ou troca com a conta conectada | Código de senha do RO Survivors |

```html
<p>Seu código do RO Survivors é <strong>{{ .Token }}</strong></p>
<p>Volte ao jogo e digite-o. Não compartilhe este código com ninguém.</p>
```

Mantenha as chaves e o ponto de `{{ .Token }}`. O Supabase troca pelo código ao enviar o email. A opção Esqueci minha senha do jogo usa **Magic link or OTP**, então editar só **Reset password** não tem efeito.

### 4. Edite seu fork e publique de novo

No **seu próprio fork**, escolha `main` em **Code**, entre na pasta `ro-survivors-frontend-2026-12-02`, abra [cloud-save-config.json](ro-survivors-frontend-2026-12-02/cloud-save-config.json) e aperte o lápis. **Substitua o arquivo inteiro** pelo exemplo e coloque seus três valores. Não mantenha o endereço de email, o Turnstile nem as configurações avançadas do site principal.

```json
{
  "supabaseUrl": "https://your-project-ref.supabase.co",
  "publishableKey": "sb_publishable_REPLACE_ME",
  "allowedOrigins": ["https://alice.github.io"]
}
```

| Campo | O que colocar |
| --- | --- |
| `supabaseUrl` | O **Project URL** do passo 1. Mantenha `https://` e não adicione `/rest/v1`. |
| `publishableKey` | A **Publishable key** do mesmo projeto. Copie todo o texto que começa com `sb_publishable_`. |
| `allowedOrigins` | O protocolo e o domínio que aparecem ao abrir o jogo. Mantenha os colchetes e deixe de fora o caminho e a `/` final. Com domínio próprio, por exemplo `["https://play.example.com"]`. |

Se o seu jogo fica em `https://alice.github.io/ro-survivors-github-page/`, o **Site URL** do Supabase é o endereço completo, e aqui `allowedOrigins` é só `["https://alice.github.io"]`. Esta lista decide se a página mostra o acesso a contas. Os dados dos jogadores são protegidos pelas permissões do banco de dados do passo 2.

> **Este JSON é público.** Nunca coloque chaves que começam com `sb_secret_`, `service_role`, a senha do banco de dados, a senha do SMTP nem a API key do serviço de email.

Aperte **Commit changes** para gravar na sua `main`. Vá em **Actions → Deploy RO Survivors to GitHub Pages**, espere a marca verde em **deploy** e abra o jogo por **Settings → Pages → Visit site**.

### 5. Teste cadastro, acesso e sincronização

1. Confira se a tela inicial mostra Convidado, Entrar e Cadastro. Em Cadastro, use um email que possa receber mensagens e não seja da equipe do projeto Supabase, com uma senha de pelo menos 8 caracteres. Confirme-a e aperte Criar conta.
2. Digite no jogo o código recebido para terminar. Crie um personagem de teste, espere a seleção de personagem indicar que o progresso foi sincronizado e escolha Save na nuvem → Sair.
3. Abra **o mesmo endereço do jogo** em outro dispositivo ou em uma janela anônima e entre com o mesmo email e senha. Se o personagem aparecer, o envio e o download funcionam.
4. Para testar a troca de senha, saia e aperte Esqueci minha senha. Digite o mesmo email, confira se o segundo tipo de código chega, defina uma nova senha e entre com ela.

Quem já tem personagens de convidado deve entrar no navegador em que jogava e abrir Save na nuvem → Transferir progresso de visitante. Ao confirmar, o progresso de convidado substitui todo o save da conta, e o save de convidado é mantido. Veja [Transferir progresso de visitante (em chinês)](docs/cloud-save.md#切換身分與轉移訪客進度).

### Dúvidas sobre contas próprias

| Problema | O que conferir primeiro |
| --- | --- |
| Ainda diz que as contas chegam em breve | Abra o endereço do jogo em uma janela anônima com `cloud-save-config.json` depois da última `/` e confira se aparece o que você acabou de publicar. Confira aspas, vírgulas, a chave pública e `allowedOrigins`. Não limpe os dados do site ainda, porque isso apaga os saves de convidado. |
| Você recebe os emails, mas os outros não | Confira se o SMTP próprio está ativado e se o provedor verificou o remetente. Depois veja os registros e limites do provedor e a caixa de spam. |
| O email tem um link e nenhum número | Volte ao passo 3 e confira se o Body dos dois modelos tem `{{ .Token }}` e foi salvo. Espere a contagem terminar e envie de novo. |
| Dá para entrar, mas não sincroniza | Confira se as duas tabelas e a Data API do passo 2, e o endereço e a chave do passo 4, são do mesmo projeto. Veja se o arquivo só tem os três campos do exemplo. Principalmente, não mantenha `"saveProtection": true` do site principal. |

Esta configuração ativa contas, IDs de jogador e saves na nuvem. Para adicionar amigos, histórico de backups na nuvem, troca de dispositivo ou clãs, prepare antes as tabelas e os serviços com os guias de [configuração avançada (em chinês)](docs/cloud-save.md#啟用) e [serviço de clãs (em chinês)](docs/cloud-save.md#公會服務).

## Contribuir

O desenvolvimento acontece na `dev`, e a `main` só contém versões lançadas. Abra os pull requests para a `dev`. A verificação falha se um PR para a `main` tiver conteúdo do jogo ainda não lançado.

`SHELL`, `ASSETS` e `PRECACHE` em `ro-survivors-frontend-2026-12-02/sw.js` são valores provisórios no git. `scripts/precache.py` os calcula a partir dos arquivos reais: o servidor local `serve_local.py` faz isso cada vez que entrega `sw.js`, e a publicação os grava na cópia publicada. Não é preciso atualizar `sw.js` ao mudar arquivos do jogo. Não faça commit dos valores calculados, porque `npm run check:light` os recusa. Novos arquivos `.js`, `.css` e `.json` do primeiro nível entram sozinhos no cache offline.

Os textos da interface são identificados pelo original em chinês tradicional: use `uiText()` e adicione-os a `standalone-ui-en.js`, `standalone-ui-es.js`, `standalone-ui-ja.js` e `standalone-ui-pt-br.js`. `npm test` avisa quando falta uma tradução.

## Mods e extensões

O [guia de extensões (em chinês)](docs/extensions.md) explica como registrar monstros, ondas solo, drops de equipamento, traduções e eventos de cena. Ele inclui um mod de exemplo desativado por padrão. Execute `npm run test:startup` para testá-lo e medir quanto a tela inicial carrega.

### Praça privada P2P

Aperte Praça privada P2P na tela inicial. Uma sala comporta o anfitrião e 7 amigos, com grupos de até 3. O jogo solo normal não cria conexões P2P.

1. A praça privada conecta os jogadores diretamente por WebRTC. Ao criar um código de convite ou de resposta, o jogo obtém seu endereço de conexão pelo Google STUN. **A outra pessoa pode descobrir seu IP pelo código**, então troque códigos só com gente de confiança.
2. O anfitrião cria um código de convite e o envia em particular a um amigo. O amigo escolhe entrar na sala de um amigo, cola o código e cria uma resposta. O anfitrião a cola e conecta. Cada amigo precisa de um novo par de códigos, e a troca deve terminar em dois minutos. Códigos da versão antiga do mod não funcionam.
3. Depois de concluir, os dois escolhem personagens com nomes diferentes e entram na Praça da Fonte. Toque em um amigo para convidá-lo para o grupo. O líder escolhe o mapa com o Capitão da Expedição e os outros confirmam. As batalhas privadas só têm chat de grupo e voltam à Praça da Fonte no final.
4. O anfitrião pode gerenciar a sala na praça para convidar mais amigos ou encerrá-la. Fechar a janela do jogo mantém a conexão. Fechar a aba a encerra. Depois de uma queda, troquem novos códigos e formem o grupo de novo.

O anfitrião repassa aparência, posição, nível, pontuação de equipamento, mensagens e dados de batalha, e pode lê-los. Algumas redes bloqueiam conexões diretas. Se não conseguirem conectar, tentem outra rede e criem um novo código. O Portão Sul e o grupo rápido usam o serviço público de sempre.

Adicione `?nop2p=1` ao endereço para desativar por um tempo. Para instalar e manter outros mods, veja a [lista local e a interface da praça privada (em chinês)](docs/extensions.md#私人廣場連線).
