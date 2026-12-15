const wrapper = document.getElementById("swiper-wrapper");

if (wrapper) {
    buscarProdutosComFallback(
        "http://localhost:8080/api/produtos?destaque=true",
        "data/slider-home.json"
    )
        .then(produtos => {
            if (!produtos.length) return;

            const slidesHtml = produtos.map(produto => {
                const imagem = escapeHtml(sanitizarUrlImagem(produto.urlImagem || produto.imagem));
                const colecao = escapeHtml(
                    produto.categoriaNome || produto.categoriaCodigo || produto.colecao || ""
                );
                const nome = escapeHtml(produto.nome || "Produto");
                const descricao = escapeHtml(produto.descricao || "");
                const preco = Number(produto.preco ?? 0);
                const precoFormatado = Number.isNaN(preco)
                    ? "0,00"
                    : preco.toFixed(2).replace(".", ",");

                return `
                    <div class="swiper-slide">
                        <div class="slide-content">
                            <div class="flower-side">
                                <div class="slide-circle"></div>
                                <img
                                    src="${imagem}"
                                    alt="${nome}"
                                    class="slide-image">
                            </div>
                            <div class="flower-card">
                                <span class="flower-tag">
                                    ${colecao}
                                </span>
                                <h2>${nome}</h2>
                                <p>${descricao}</p>
                                <div class="flower-price">
                                    R$ ${precoFormatado}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");

            wrapper.innerHTML = slidesHtml;

            if (typeof Swiper !== "undefined" && document.querySelector(".mySwiper")) {
                new Swiper(".mySwiper", {
                    loop: produtos.length > 1,
                    centeredSlides: true,
                    slidesPerView: 1,
                    speed: 1200,
                    navigation: {
                        nextEl: ".home-button-next",
                        prevEl: ".home-button-prev"
                    }
                });
            }
        })
        .catch(erro => console.error("Erro ao carregar slider da home:", erro));
}
