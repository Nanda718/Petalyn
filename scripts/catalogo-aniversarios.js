const cardsAniversarios = document.getElementById("cards-catalogo-aniversarios");

if (cardsAniversarios) {
    fetch("http://localhost:8080/api/produtos?categoria=ANIVERSARIOS")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(aniversarios => {
                const imagem = aniversarios.urlImagem || aniversarios.imagem || "";
                const preco = Number(aniversarios.preco ?? 0);

                cardsAniversarios.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${aniversarios.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${aniversarios.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${aniversarios.id ?? ""}" data-slug="${aniversarios.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperAniversarios", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".aniversarios-next",
                    prevEl: ".aniversarios-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar aniversários:", erro));
}