const cardsSimples = document.getElementById("cards-catalogo-simples");

if (cardsSimples) {
    fetch("http://localhost:8080/api/produtos?categoria=SIMPLES")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(simples => {
                const imagem = simples.urlImagem || simples.imagem || "";
                const preco = Number(simples.preco ?? 0);

                cardsSimples.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${simples.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${simples.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${simples.id ?? ""}" data-slug="${simples.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperSimples", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".simples-next",
                    prevEl: ".simples-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar simples:", erro));
}