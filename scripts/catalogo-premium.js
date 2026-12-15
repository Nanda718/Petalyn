const cardsPremium = document.getElementById("cards-catalogo-premium");

if (cardsPremium) {
    fetch("http://localhost:8080/api/produtos?categoria=PREMIUM")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(premium => {
                const imagem = premium.urlImagem || premium.imagem || "";
                const preco = Number(premium.preco ?? 0);

                cardsPremium.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${premium.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${premium.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${premium.id ?? ""}" data-slug="${premium.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperPremium", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".premium-next",
                    prevEl: ".premium-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar premium:", erro));
}