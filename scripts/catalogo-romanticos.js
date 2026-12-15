const cardsRomanticos = document.getElementById("cards-catalogo-romanticos");

if (cardsRomanticos) {
    fetch("http://localhost:8080/api/produtos?categoria=ROMANTICOS")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(romanticos => {
                const imagem = romanticos.urlImagem || romanticos.imagem || "";
                const preco = Number(romanticos.preco ?? 0);

                cardsRomanticos.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${romanticos.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${romanticos.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${romanticos.id ?? ""}" data-slug="${romanticos.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperRomanticos", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".romanticos-next",
                    prevEl: ".romanticos-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar românticos:", erro));
}