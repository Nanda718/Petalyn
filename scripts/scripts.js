/* AOS SCRIPT ------------------------------------------------------*/
if (typeof AOS !== "undefined") {
    AOS.init({
        duration: 1200,
        once: true
    });
}

/* MOBILE BTN SCRIPT ----------------------------------------------------*/
const mobileBtn = document.querySelector(".mobile-btn");
const mobileMenu = document.querySelector(".mobile-menu");

if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("active");
    });
}

/* UTILITÁRIOS COMPARTILHADOS -------------------------------------------*/
function escapeHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function sanitizarUrlImagem(url) {
    const valor = String(url ?? "").trim().replace(/\\/g, "/");
    if (!valor) return "";
    if (/^(javascript|data|vbscript):/i.test(valor)) return "";
    return valor;
}

async function buscarProdutosComFallback(apiUrl, fallbackJsonUrl) {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`Erro HTTP ${response.status}`);
        }
        const dados = await response.json();
        if (!Array.isArray(dados)) {
            throw new Error("Formato de resposta inválido da API");
        }
        return dados;
    } catch (erroApi) {
        if (!fallbackJsonUrl) throw erroApi;

        const fallbackResp = await fetch(fallbackJsonUrl);
        if (!fallbackResp.ok) throw erroApi;

        const fallbackDados = await fallbackResp.json();
        return Array.isArray(fallbackDados) ? fallbackDados : [];
    }
}

function carregarCategoriaCatalogo({
    containerId,
    categoriaCodigo,
    swiperSelector,
    nextSelector,
    prevSelector,
    fallbackJson = null
}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const apiUrl = `http://localhost:8080/api/produtos?categoria=${encodeURIComponent(categoriaCodigo)}`;

    buscarProdutosComFallback(apiUrl, fallbackJson)
        .then(produtos => {
            if (!produtos.length) {
                container.innerHTML = `<p class="catalogo-vazio">Nenhum produto disponível nesta categoria.</p>`;
                return;
            }

            const slidesHtml = produtos.map(produto => {
                const imagem = escapeHtml(sanitizarUrlImagem(produto.urlImagem || produto.imagem));
                const nome = escapeHtml(produto.nome || "Produto");
                const preco = Number(produto.preco ?? 0);
                const precoFormatado = Number.isNaN(preco)
                    ? "0,00"
                    : preco.toFixed(2).replace(".", ",");

                return `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${nome}</h2>
                                        <span>R$ ${precoFormatado}</span>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label="Mais detalhes de ${nome}"
                                        data-produto-id="${escapeHtml(produto.id ?? "")}"
                                        data-slug="${escapeHtml(produto.slug ?? "")}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");

            container.innerHTML = slidesHtml;

            if (typeof Swiper !== "undefined") {
                new Swiper(swiperSelector, {
                    speed: 1000,
                    slidesPerView: 4,
                    spaceBetween: -50,
                    navigation: {
                        nextEl: nextSelector,
                        prevEl: prevSelector
                    },
                    breakpoints: {
                        0: { slidesPerView: 1 },
                        600: { slidesPerView: 2 },
                        900: { slidesPerView: 3 },
                        1200: { slidesPerView: 4 }
                    }
                });
            }
        })
        .catch(erro => {
            console.error(`Erro ao carregar ${categoriaCodigo.toLowerCase()}:`, erro);
        });
}

/* FILTRO ATIVO NO CATÁLOGO ---------------------------------------------*/
const botoesFiltroCatalogo = document.querySelectorAll(".categorias-catalogo .categoria-btn");
if (botoesFiltroCatalogo.length > 0) {
    botoesFiltroCatalogo.forEach(btn => {
        btn.addEventListener("click", () => {
            botoesFiltroCatalogo.forEach(item => item.classList.remove("active"));
            btn.classList.add("active");
        });
    });
}
