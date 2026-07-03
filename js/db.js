// funcoes de acesso aos dados (localStorage)
// os dados iniciais vem dos arquivos json da pasta /data, depois disso
// fica tudo salvo no localStorage do navegador

const DB = {
    getAll(chave) {
        return JSON.parse(localStorage.getItem(chave)) || [];
    },

    saveAll(chave, lista) {
        localStorage.setItem(chave, JSON.stringify(lista));
    },

    add(chave, item) {
        const lista = DB.getAll(chave);
        item.id = Date.now();
        lista.push(item);
        DB.saveAll(chave, lista);
        return item;
    },

    update(chave, id, novosDados) {
        const lista = DB.getAll(chave);
        const idx = lista.findIndex(i => i.id === id);
        if (idx > -1) {
            lista[idx] = { ...lista[idx], ...novosDados };
            DB.saveAll(chave, lista);
        }
    },

    remove(chave, id) {
        const lista = DB.getAll(chave).filter(i => i.id !== id);
        DB.saveAll(chave, lista);
    },

    find(chave, id) {
        return DB.getAll(chave).find(i => i.id === id);
    }
};

async function carregarJSON(nomeArquivo) {
    const caminho = (typeof DATA_PATH !== "undefined" ? DATA_PATH : "data/") + nomeArquivo;
    const resposta = await fetch(caminho);
    if (!resposta.ok) {
        throw new Error("erro ao carregar " + caminho);
    }
    return resposta.json();
}

// só carrega os json na primeira vez, depois disso usa o que ja ta salvo
async function seedDatabase() {
    if (!localStorage.getItem("seedDone")) {
        const [generos, jogos, jogadores] = await Promise.all([
            carregarJSON("generos.json"),
            carregarJSON("jogos.json"),
            carregarJSON("jogadores.json")
        ]);

        DB.saveAll("generos", generos);
        DB.saveAll("jogos", jogos);
        DB.saveAll("jogadores", jogadores);
        localStorage.setItem("seedDone", "true");
    }
}

// as paginas usam dbReady.then(...) pra so mostrar os dados depois que
// o fetch dos json terminou
const dbReady = seedDatabase().catch(erro => {
    console.error(erro);
    alert("Deu erro ao carregar os dados. Se abriu o arquivo direto (file://), tem que rodar com um servidor local tipo 'python3 -m http.server'.");
});
