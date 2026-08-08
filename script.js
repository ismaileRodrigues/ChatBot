 const WHATSAPP_LOJA = "5541998642005";
    const INSTAGRAM = "@donuts.t.i.a";
    const ENDERECO_LOJA = "Rua Benjamin Gedião Ferreira, 80, casa 4 - Jardim Bela Vista";

    // Cardápio chumbado em JSON interno com preços atualizados da tabela
    const CARDAPIO_JSON = [
      { categoria: "Mini Donuts", nome: "Mini Tradicional", precoSem: "R$ 3,50", precoCom: "R$ 3,80" },
      { categoria: "Mini Donuts", nome: "Mini Especial", precoSem: "R$ 4,50", precoCom: "R$ 4,80" },
      { categoria: "Mini Donuts", nome: "Mini Personalizado", precoSem: "R$ 4,50", precoCom: "R$ 4,80" },
      { categoria: "Donuts Tradicional", nome: "Chocolate ao Leite", precoSem: "R$ 10,50", precoCom: "R$ 11,50" },
      { categoria: "Donuts Tradicional", nome: "Chocolate Branco", precoSem: "R$ 10,50", precoCom: "R$ 11,50" },
      { categoria: "Donuts Especial", nome: "Sonho de Valsa", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Ouro Branco", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Kit Kat", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Paçoca", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Laka", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Oreo", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Prestígio", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Geleia de Morango", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Sensação", precoSem: "R$ 11,00", precoCom: "R$ 13,50" },
      { categoria: "Donuts Especial", nome: "Nutella", precoSem: "R$ 13,50", precoCom: "R$ 15,00" },
      { categoria: "Donuts Especial", nome: "Ninho com Nutella", precoSem: "R$ 13,50", precoCom: "R$ 15,00" },
      { categoria: "Donuts Especial", nome: "Banoffe", precoSem: "R$ 16,00", precoCom: "-" },
      { categoria: "Donuts Salgado", nome: "Cheddar com Bacon", precoSem: "R$ 11,00", precoCom: "R$ 12,50" }
    ];
    
    let cardapioData = [];
    let carrinho = [];
    let itemAtual = {};
    let cliente = { nome:"", entrega:"", endereco:"", pagamento:"", observacao:"" };

    const chat = document.getElementById("chat");
    const panel = document.getElementById("panel");

    function hora(){ return new Date().toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit"}); }
    function moeda(v) { 
        if(typeof v === 'string') return v; 
        return v.toLocaleString("pt-BR", {style:"currency", currency:"BRL"}); 
    }
    
    function parseDinheiro(valorTexto) {
        if(!valorTexto || valorTexto === '-' || valorTexto.trim() === '') return 0;
        let numeroLimpo = valorTexto.replace(/[R$\s]/g, '').replace(',', '.');
        return parseFloat(numeroLimpo) || 0;
    }

    function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

    function msg(text, who="bot"){
      const div = document.createElement("div");
      div.className = `msg ${who}`;
      div.innerHTML = `${escapeHtml(text)}<span class="time">${hora()}${who === "user" ? " <span class='check'>✓✓</span>" : ""}</span>`;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }

    function escapeHtml(text){
      return String(text).replace(/[&<>'"]/g, s => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#039;","\"":"&quot;"}[s]));
    }

    function clear(){ panel.innerHTML = ""; }
    function btn(text, fn, cls="option"){
      const b = document.createElement("button");
      b.className = cls;
      b.innerHTML = text;
      b.onclick = fn;
      panel.appendChild(b);
    }

    // Inicialização - carrega o JSON interno
    window.onload = async () => {
        clear();
        await sleep(250); msg("Olá! Seja bem-vindo(a) à Donuts Tia 🍩💖");
        
        carregarCardapioLocal();
    };

    function carregarCardapioLocal() {
        cardapioData = [];

        CARDAPIO_JSON.forEach(item => {
            if(item.precoSem && item.precoSem !== '-') {
                cardapioData.push({
                    nome: item.nome,
                    tipo: "Sem Recheio",
                    precoTexto: item.precoSem,
                    precoNum: parseDinheiro(item.precoSem)
                });
            }
            if(item.precoCom && item.precoCom !== '-') {
                cardapioData.push({
                    nome: item.nome,
                    tipo: "Com Recheio",
                    precoTexto: item.precoCom,
                    precoNum: parseDinheiro(item.precoCom)
                });
            }
        });

        msg(`Cardápio carregado com sucesso! ✨\n\nVou montar seu pedido por aqui e no final você envia o resumo direto no WhatsApp da loja.\n\nInstagram: ${INSTAGRAM}`);
        pedirNome();
    }

    function pedirNome(){
      msg("Para começar, qual é o seu nome?");
      clear();
      panel.innerHTML = `<input id="nome" placeholder="Digite seu nome" autocomplete="name" />`;
      btn("Continuar", () => {
        const nome = document.getElementById("nome").value.trim();
        if(!nome) return alert("Digite seu nome para continuar.");
        cliente.nome = nome;
        msg(nome, "user");
        menuPrincipal();
      }, "option primary");
    }

    function menuPrincipal(){
      clear();
      msg(`${cliente.nome}, escolha uma opção do menu:`);
      
      cardapioData.forEach((p, i) => {
        btn(`<strong>${p.nome}</strong> - ${p.tipo}<small>${p.precoTexto} cada</small>`, () => escolherProduto(i));
      });

      if(carrinho.length){
        btn(`Ver carrinho e finalizar <small>${carrinho.length} item(ns) no pedido</small>`, finalizarDados, "option secondary");
        btn("Limpar carrinho", () => { carrinho = []; msg("Carrinho limpo", "user"); menuPrincipal(); }, "option danger");
      }
    }

    function escolherProduto(index){
      itemAtual = {...cardapioData[index], quantidade:1, detalhes:""};
      msg(`${itemAtual.nome} - ${itemAtual.tipo}`, "user");
      msg("Quantas unidades você deseja?");
      clear();
      panel.innerHTML = `<input id="qtd" type="number" min="1" value="1" inputmode="numeric" />`;
      btn("Confirmar quantidade", () => {
        const qtd = Number(document.getElementById("qtd").value);
        if(!qtd || qtd < 1) return alert("Digite uma quantidade válida.");
        itemAtual.quantidade = qtd;
        msg(`${qtd} unidade(s)`, "user");
        pedirDetalhesItem();
      }, "option primary");
    }

    function pedirDetalhesItem(){
      clear();
      msg("Se quiser, informe detalhes. Se não, pode apenas confirmar.");
      panel.innerHTML = `<textarea id="detalhes" placeholder="Ex.: caixa pra presente, alguma observação..."></textarea>`;
      btn("Adicionar ao carrinho", () => {
        const detalhes = document.getElementById("detalhes").value.trim() || "Sem detalhes adicionais";
        itemAtual.detalhes = detalhes;
        carrinho.push(itemAtual);
        if (detalhes !== "Sem detalhes adicionais") msg(detalhes, "user");
        
        const subtotal = itemAtual.precoNum * itemAtual.quantidade;
        msg(`Adicionado ao carrinho ✅\nSubtotal do item: ${moeda(subtotal)}`);
        aposItem();
      }, "option primary");
    }

    function aposItem(){
      clear();
      btn("Adicionar mais donuts", () => { msg("Adicionar mais donuts", "user"); menuPrincipal(); }, "option");
      btn("Finalizar pedido", () => { msg("Finalizar pedido", "user"); finalizarDados(); }, "option primary");
    }

    function total(){ return carrinho.reduce((s, i) => s + (i.precoNum * i.quantidade), 0); }

    function finalizarDados(){
      if(!carrinho.length){ msg("Seu carrinho ainda está vazio."); return menuPrincipal(); }
      clear();
      msg("Você prefere retirada ou entrega?");
      btn("Retirada na loja", () => { cliente.entrega = "Retirada na loja"; cliente.endereco = ENDERECO_LOJA; msg("Retirada na loja", "user"); escolherPagamento(); });
      btn("Entrega", () => { cliente.entrega = "Entrega"; msg("Entrega", "user"); pedirEndereco(); });
    }

    function pedirEndereco(){
      clear();
      msg("Digite o endereço completo para entrega:");
      panel.innerHTML = `<textarea id="endereco" placeholder="Rua, número, bairro e ponto de referência"></textarea>`;
      btn("Continuar", () => {
        const end = document.getElementById("endereco").value.trim();
        if(!end) return alert("Digite o endereço de entrega.");
        cliente.endereco = end;
        msg(end, "user");
        escolherPagamento();
      }, "option primary");
    }

    function escolherPagamento(){
      clear();
      msg("Qual forma de pagamento?");
      ["Pix", "Cartão", "Dinheiro"].forEach(p => btn(p, () => { cliente.pagamento = p; msg(p, "user"); pedirObservacao(); }));
    }

    function pedirObservacao(){
      clear();
      msg("Tem alguma observação sobre o pedido ou horário desejado?");
      panel.innerHTML = `<textarea id="obs" placeholder="Ex.: retirar às 15h, entregar após 18h..."></textarea>`;
      btn("Continuar", () => {
        cliente.observacao = document.getElementById("obs").value.trim() || "Nenhuma";
        msg(cliente.observacao, "user");
        mostrarResumo();
      }, "option primary");
      btn("Sem observação", () => { cliente.observacao = "Nenhuma"; msg("Sem observação", "user"); mostrarResumo(); }, "option secondary");
    }

    function textoItens(){
      return carrinho.map((i, idx) => `${idx+1}. ${i.quantidade}x ${i.nome} - ${i.tipo} (${i.precoTexto} un.)\n   Detalhes: ${i.detalhes}\n   Subtotal: ${moeda(i.precoNum*i.quantidade)}`).join("\n\n");
    }

    function resumoWhatsapp(){
      return `Olá! Gostaria de fazer um pedido na DonutsTia 🍩\n\n`+
        `*Cliente:* ${cliente.nome}\n\n`+
        `*Itens:*\n${textoItens()}\n\n`+
        `*Total estimado:* ${moeda(total())}\n`+
        `*Tipo:* ${cliente.entrega}\n`+
        `${cliente.entrega === "Entrega" ? `*Endereço:* ${cliente.endereco}\n` : `*Retirada:* ${ENDERECO_LOJA}\n`}`+
        `*Pagamento:* ${cliente.pagamento}\n`+
        `*Observação:* ${cliente.observacao}\n\n`+
        `Pode confirmar o pedido para mim?`;
    }

    function mostrarResumo(){
      clear();
      msg("Prontinho! Confira o resumo antes de enviar para o WhatsApp.");
      const box = document.createElement("div");
      box.className = "summary";
      box.innerHTML = `<strong>Resumo do pedido</strong><br><br>Cliente: ${cliente.nome}<br><br>${textoItens().replace(/\n/g, '<br>')}<br><br><strong>Total estimado: ${moeda(total())}</strong><br>Tipo: ${cliente.entrega}<br>Pagamento: ${cliente.pagamento}<br>Observação: ${cliente.observacao}`;
      panel.appendChild(box);

      const a = document.createElement("a");
      a.className = "option primary";
      a.style.display = "block";
      a.style.textDecoration = "none";
      a.href = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(resumoWhatsapp())}`;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Enviar pedido no WhatsApp 💬";
      panel.appendChild(a);

      btn("Editar / adicionar mais itens", () => { msg("Editar pedido", "user"); menuPrincipal(); }, "option secondary");
      btn("Começar de novo", () => {
        msg("Começar de novo", "user");
        carrinho = []; itemAtual = {}; cliente = { nome:"", entrega:"", endereco:"", pagamento:"", observacao:"" };
        chat.innerHTML = `<div class="day">HOJE</div>`;
        window.onload();
      }, "option danger");
    }