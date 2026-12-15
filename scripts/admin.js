const API_BASE = "http://localhost:8080/api";

const els = {
  banner: document.getElementById("feedbackBanner"),
  totalCategorias: document.getElementById("totalCategorias"),
  totalProdutos: document.getElementById("totalProdutos"),
  btnAtualizar: document.getElementById("btnAtualizarTudo"),
  formProduto: document.getElementById("formProduto"),
  formCategoria: document.getElementById("formCategoria"),
  selectCategoria: document.getElementById("produtoCategoria"),
  filtroCategoria: document.getElementById("filtroCategoria"),
  listaCategorias: document.getElementById("listaCategorias"),
  tabelaBody: document.getElementById("tabelaProdutosBody"),
};

let categoriasCache = [];

function escapeHtml(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function mostrarAviso(mensagem, tipo = "ok") {
  els.banner.textContent = mensagem;
  els.banner.className = `admin-alert admin-alert--${tipo}`;
}

function limparAviso() {
  els.banner.textContent = "";
  els.banner.className = "admin-alert is-hidden";
}

function formatarErroRequisicao(err) {
  const mensagem = String(err?.message || "");
  if (err instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(mensagem)) {
    return `Não foi possível conectar à API (${API_BASE}). Verifique se o petalyn-backend está em execução na porta 8080.`;
  }
  return mensagem || "Erro inesperado ao comunicar com a API.";
}

function normalizarCaminhoImagem(caminho) {
  const valor = String(caminho || "").trim().replace(/\\/g, "/");
  if (/^(javascript|data|vbscript):/i.test(valor)) return "";
  return valor;
}

function formatarPreco(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "R$ 0,00";
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

async function lerErroResposta(resp) {
  try {
    const data = await resp.json();
    const base = data.mensagem || data.message || data.erro || data.error || `Erro HTTP ${resp.status}`;
    if (data.campos && typeof data.campos === "object") {
      const detalhes = Object.entries(data.campos)
        .map(([campo, msg]) => `${campo}: ${msg}`)
        .join("; ");
      if (detalhes) return `${base} (${detalhes})`;
    }
    return base;
  } catch {
    return `Erro HTTP ${resp.status}`;
  }
}

async function carregarCategorias({ silencioso = false } = {}) {
  try {
    const resp = await fetch(`${API_BASE}/categorias`);
    if (!resp.ok) throw new Error(await lerErroResposta(resp));

    const dados = await resp.json();
    categoriasCache = Array.isArray(dados) ? dados : [];
    els.totalCategorias.textContent = String(categoriasCache.length);

    if (!categoriasCache.length) {
      els.selectCategoria.innerHTML = `<option value="">Nenhuma categoria encontrada</option>`;
      els.listaCategorias.innerHTML = `<li class="admin-muted">Nenhuma categoria cadastrada.</li>`;
      return { ok: true };
    }

    const optionsHtml = categoriasCache
      .map((cat) => {
        const codigo = escapeHtml(cat.codigo);
        const nome = escapeHtml(cat.nome);
        return `<option value="${codigo}">${nome} (${codigo})</option>`;
      })
      .join("");

    els.selectCategoria.innerHTML = optionsHtml;

    const filtroAtual = els.filtroCategoria.value;
    els.filtroCategoria.innerHTML = `<option value="">Todas as categorias</option>${optionsHtml}`;
    els.filtroCategoria.value = filtroAtual;

    els.listaCategorias.innerHTML = categoriasCache
      .map(
        (cat) =>
          `<li class="admin-tag">${escapeHtml(cat.nome)} · <code>${escapeHtml(cat.codigo)}</code></li>`
      )
      .join("");

    return { ok: true };
  } catch (err) {
    const detalhe = formatarErroRequisicao(err);
    els.totalCategorias.textContent = "0";
    els.selectCategoria.innerHTML = `<option value="">Erro ao carregar categorias</option>`;
    els.listaCategorias.innerHTML = `<li class="admin-muted">Falha ao consultar /api/categorias.</li>`;
    if (!silencioso) {
      mostrarAviso(`Não foi possível carregar categorias: ${detalhe}`, "err");
    }
    return { ok: false, erro: detalhe };
  }
}

function obterCodigoCategoria(produto) {
  if (produto.categoriaCodigo) return produto.categoriaCodigo;
  if (typeof produto.categoria === "string") return produto.categoria;
  if (produto.categoria && produto.categoria.codigo) return produto.categoria.codigo;
  const encontrada = categoriasCache.find((c) => c.id === produto.categoriaId);
  return encontrada ? encontrada.codigo : "—";
}

async function carregarProdutos({ silencioso = false } = {}) {
  const categoriaFiltro = els.filtroCategoria.value;
  const params = new URLSearchParams({ incluirIndisponiveis: "true" });
  if (categoriaFiltro) {
    params.set("categoria", categoriaFiltro);
  }
  const url = `${API_BASE}/produtos?${params.toString()}`;

  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(await lerErroResposta(resp));

    const produtos = await resp.json();
    const lista = Array.isArray(produtos) ? produtos : [];
    els.totalProdutos.textContent = String(lista.length);

    if (!lista.length) {
      els.tabelaBody.innerHTML = `<tr><td colspan="7" class="admin-muted">Nenhum produto encontrado.</td></tr>`;
      return { ok: true };
    }

    els.tabelaBody.innerHTML = lista
      .map((prod) => {
        const imgSrc = escapeHtml(normalizarCaminhoImagem(prod.urlImagem || prod.url_imagem));
        const nome = escapeHtml(prod.nome || "Sem nome");
        const slug = escapeHtml(prod.slug || "");
        const catCod = escapeHtml(obterCodigoCategoria(prod));
        const estoque = escapeHtml(prod.estoqueDisponivel ?? prod.estoque_disponivel ?? 0);
        const ativo = prod.disponivel !== false;
        const id = prod.id != null ? escapeHtml(prod.id) : null;

        return `
          <tr>
            <td>
              <img src="${imgSrc}" alt="${nome}" class="admin-thumb" />
            </td>
            <td>
              <div><strong>${nome}</strong></div>
              <div class="admin-muted">${slug}</div>
            </td>
            <td><code>${catCod}</code></td>
            <td>${formatarPreco(prod.preco)}</td>
            <td>${estoque}</td>
            <td>
              <span class="admin-badge ${ativo ? "admin-badge--ok" : "admin-badge--off"}">
                ${ativo ? "Disponível" : "Indisponível"}
              </span>
            </td>
            <td>
              ${
                id !== null
                  ? `<button type="button" class="admin-btn admin-btn--danger" data-delete-id="${id}" data-delete-nome="${nome}">Excluir</button>`
                  : `<span class="admin-muted">—</span>`
              }
            </td>
          </tr>
        `;
      })
      .join("");

    return { ok: true };
  } catch (err) {
    const detalhe = formatarErroRequisicao(err);
    els.totalProdutos.textContent = "0";
    els.tabelaBody.innerHTML = `<tr><td colspan="7" class="admin-muted">Erro ao carregar produtos.</td></tr>`;
    if (!silencioso) {
      mostrarAviso(`Não foi possível carregar produtos: ${detalhe}`, "err");
    }
    return { ok: false, erro: detalhe };
  }
}

els.formProduto.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fd = new FormData(els.formProduto);

  const payload = {
    slug: String(fd.get("slug") || "").trim(),
    nome: String(fd.get("nome") || "").trim(),
    descricao: String(fd.get("descricao") || "").trim(),
    tipoFlor: String(fd.get("tipoFlor") || "").trim(),
    cor: String(fd.get("cor") || "").trim(),
    ocasiao: String(fd.get("ocasiao") || "").trim(),
    preco: Number(fd.get("preco")),
    estoqueDisponivel: Number(fd.get("estoqueDisponivel")),
    ordemExibicao: Number(fd.get("ordemExibicao") || 1),
    urlImagem: normalizarCaminhoImagem(fd.get("urlImagem")),
    disponivel: els.formProduto.disponivel.checked,
    emDestaque: els.formProduto.emDestaque.checked,
    categoriaCodigo: String(fd.get("categoriaCodigo") || "").trim(),
  };

  try {
    const resp = await fetch(`${API_BASE}/produtos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) throw new Error(await lerErroResposta(resp));

    mostrarAviso(`Produto "${payload.nome}" cadastrado com sucesso!`);
    els.formProduto.reset();
    els.formProduto.urlImagem.value = "img/produtos-img/";
    els.formProduto.estoqueDisponivel.value = "10";
    els.formProduto.ordemExibicao.value = "1";
    els.formProduto.disponivel.checked = true;
    await carregarProdutos();
  } catch (err) {
    mostrarAviso(`Erro ao cadastrar produto: ${formatarErroRequisicao(err)}`, "err");
  }
});

els.formCategoria.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fd = new FormData(els.formCategoria);

  const payload = {
    codigo: String(fd.get("codigo") || "").trim().toUpperCase(),
    nome: String(fd.get("nome") || "").trim(),
    descricao: String(fd.get("descricao") || "").trim(),
  };

  try {
    const resp = await fetch(`${API_BASE}/categorias`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) throw new Error(await lerErroResposta(resp));

    mostrarAviso(`Categoria "${payload.nome}" (${payload.codigo}) salva!`);
    els.formCategoria.reset();
    await carregarCategorias();
  } catch (err) {
    mostrarAviso(`Erro ao salvar categoria: ${formatarErroRequisicao(err)}`, "err");
  }
});

els.tabelaBody.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-delete-id]");
  if (!btn) return;

  const id = btn.getAttribute("data-delete-id");
  const nome = btn.getAttribute("data-delete-nome") || `#${id}`;
  if (!window.confirm(`Deseja realmente excluir o produto "${nome}"?`)) return;

  try {
    const resp = await fetch(`${API_BASE}/produtos/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!resp.ok) throw new Error(await lerErroResposta(resp));

    mostrarAviso(`Produto #${id} removido.`);
    await carregarProdutos();
  } catch (err) {
    mostrarAviso(`Não foi possível excluir o produto: ${formatarErroRequisicao(err)}`, "err");
  }
});

async function sincronizarPainel({ mostrarSucesso = false } = {}) {
  const [resCategorias, resProdutos] = await Promise.all([
    carregarCategorias({ silencioso: true }),
    carregarProdutos({ silencioso: true }),
  ]);

  if (resCategorias.ok && resProdutos.ok) {
    if (mostrarSucesso) {
      mostrarAviso("Dados sincronizados com a API.");
    } else {
      limparAviso();
    }
    return;
  }

  mostrarAviso(resProdutos.erro || resCategorias.erro || "Falha ao sincronizar com a API.", "err");
}

els.filtroCategoria.addEventListener("change", () => carregarProdutos());
els.btnAtualizar.addEventListener("click", () => sincronizarPainel({ mostrarSucesso: true }));

document.addEventListener("DOMContentLoaded", () => {
  sincronizarPainel();
});
