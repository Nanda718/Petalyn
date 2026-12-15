const wrapper = document.getElementById("swiper-wrapper");

if (wrapper) {
    fetch("http://localhost:8080/api/produtos?destaque=true")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(produto => {
                const imagem = produto.urlImagem || produto.imagem || "";
                const colecao = produto.categoriaNome || produto.categoriaCodigo || produto.colecao || "";
                const preco = Number(produto.preco ?? 0);

                wrapper.innerHTML += `
                    <div class="swiper-slide">
                        <div class="slide-content">
                            <div class="flower-side">
                                <div class="slide-circle"></div>
                                <img
                                    src="${imagem}"
                                    alt="${produto.nome}"
                                    class="slide-image">
                            </div>
                            <div class="flower-card">
                                <span class="flower-tag">
                                    ${colecao}
                                </span>
                                <h2>${produto.nome}</h2>
                                <p>${produto.descricao || ""}</p>
                                <div class="flower-price">
                                    R$ ${preco.toFixed(2).replace(".", ",")}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            if (document.querySelector(".mySwiper")) {
                new Swiper(".mySwiper", {
                    loop: true,
                    speed: 1200,
                    navigation: {
                        nextEl: ".swiper-button-next",
                        prevEl: ".swiper-button-prev"
                    }
                });
            }
        })
        .catch(erro => console.error("Erro ao carregar slider da home:", erro));
}