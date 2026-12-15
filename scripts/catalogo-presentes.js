const cardsPresentes = document.getElementById("cards-catalogo-presentes");

if (cardsPresentes) {
    fetch("http://localhost:8080/api/produtos?categoria=PRESENTES")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(presentes => {
                const imagem = presentes.urlImagem || presentes.imagem || "";
                const preco = Number(presentes.preco ?? 0);

                cardsPresentes.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${presentes.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${presentes.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${presentes.id ?? ""}" data-slug="${presentes.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperPresentes", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".presentes-next",
                    prevEl: ".presentes-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar presentes:", erro));
}