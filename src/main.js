import './style.css';
import { initInteractions } from './experience/interactions.js';

const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.5"/></svg>';
const diagonal = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5"/></svg>';
const brand = `<img class="brand-logo" src="/assets/logo-letra.png" alt="Almo Rael" />`;
const wa = 'https://wa.me/5521999473143?text=' + encodeURIComponent('Olá, Almo Rael! Quero conversar sobre um projeto de tela de LED sob medida.');

const marqueeItems = ['Home cinema', 'Piscinas & lazer', 'Fachadas', 'Totens', 'Projetos especiais', 'Telas chanfradas', 'Fabricação própria', 'Instalação'];

const galleryTiles = [
  ['/assets/images/projetos-especiais/museu-tunel.jpg', 'Túnel imersivo'],
  ['/assets/images/residencial/outdoor-mastercasa.jpg', 'Outdoor externo'],
  ['/assets/images/comercial/totem.jpg', 'Totem digital'],
  ['/assets/images/residencial/home-cinema.jpg', 'Home cinema'],
  ['/assets/images/projetos-especiais/chanfrada.jpg', 'Chanfrada'],
  ['/assets/images/projetos-especiais/carro.jpg', 'LED no carro'],
];

const differentials = [
  ['/assets/images/diferenciais/componentes.jpg', '01', 'Fabricação própria', 'Desenvolvimento e montagem dos painéis sob controle da Almo Rael, com estruturas em alumínio.'],
  ['/assets/images/diferenciais/solda.jpg', '02', 'Estrutura de fabricação', 'Leveza, resistência e acabamento pensados para o seu ambiente.'],
  ['/assets/images/diferenciais/instalacao.jpg', '03', 'Instalação', 'Instalação, configuração de imagem e orientação de uso, com acompanhamento técnico.'],
  ['/assets/images/diferenciais/config.jpg', '04', 'Personalização', 'Medidas, formato, resolução e acabamento definidos com a equipe, sob medida.'],
  ['/assets/images/diferenciais/fabrica.jpg', '05', 'Projetos diferenciados', 'Módulos selecionados para brilho, qualidade de imagem e condições de uso — inclusive em um país tropical.'],
];

const cases = [
  { img: '/assets/images/comercial/natuzzi.jpg', top: true, brand: 'NATUZZI EDITIONS', title: 'Casa Shopping', type: 'TELA PRO INDOOR PERSONALIZADA', copy: 'Display interno sob medida para valorizar o ambiente de loja e destacar a coleção da marca.' },
  { img: '/assets/images/projetos-especiais/museu-telas6.jpg', top: false, brand: 'MUSEU DO AMANHÃ', title: 'Expo Celular50', type: 'TELAS P4.0 PRO · TÚNEL, QUADROS E LUMINÁRIAS', copy: 'Projeto especial com telas personalizadas — túnel imersivo, quadros e luminárias de LED — para a exposição.' },
];

const faqs = [
  ['A tela pode ter a medida do meu espaço?', 'Sim. A Almo Rael desenvolve telas personalizadas. Medidas, formato, resolução, acabamento e fixação são definidos com a equipe conforme o ambiente e a viabilidade técnica do projeto.'],
  ['A instalação e a configuração estão inclusas?', 'A solução completa contempla fabricação, instalação especializada, configuração e orientação de uso. As condições de infraestrutura e responsabilidades de preparação do local são detalhadas na proposta.'],
  ['Como funcionam a garantia e o suporte?', 'Há assistência técnica presencial durante o período de garantia e acompanhamento pós-venda. O prazo e a cobertura são especificados na proposta e na contratação, de acordo com o equipamento.'],
  ['Qual é o investimento e o prazo?', 'Cada projeto tem uma proposta personalizada. Ambiente, medidas, características técnicas, acabamento e instalação influenciam o investimento e o prazo. Consulte a equipe sobre as condições de pagamento disponíveis.'],
  ['Vocês fazem locação de telas?', 'Não. A Almo Rael trabalha com a venda de telas de LED e soluções personalizadas, com desenvolvimento, fabricação e instalação.'],
];

document.querySelector('#root').innerHTML = `
  <a class="skip-link" href="#conteudo">Ir para o conteúdo</a>
  <div class="page-progress" aria-hidden="true"></div>
  <header class="header">
    <a class="brand" href="#inicio" aria-label="Almo Rael — início">${brand}</a>
    <nav class="nav" id="navigation" aria-label="Navegação principal">
      <a href="#solucoes">Soluções</a><a href="#engenharia">Nossa tecnologia</a><a href="#projetos">Projetos</a>
    </nav>
    <a class="header-cta" href="#contato">Vamos projetar ${diagonal}</a>
    <button class="menu-button" aria-label="Abrir menu" aria-controls="navigation" aria-expanded="false"><span></span><span></span></button>
  </header>
  <main id="conteudo">
    <section class="hero" id="inicio">
      <div class="ambient-light" aria-hidden="true"></div>
      <div class="hero-overline mono"><span class="status-dot"></span> LED SOB MEDIDA. POSSIBILIDADES SEM LIMITES.</div>
      <div class="hero-main">
        <div class="hero-copy">
          <h1><span class="line-mask"><span>Seu espaço.</span></span><span class="line-mask"><span>Sua ideia.</span></span><span class="line-mask"><span class="accent">Nossa tecnologia.</span></span></h1>
          <p class="hero-description">Telas de LED personalizadas que unem tecnologia e design. <strong>Fabricação própria, instalação e suporte.</strong> Tudo com a Almo Rael.</p>
          <div class="hero-actions"><a class="button button-red magnetic" href="#contato">Projetar minha tela ${arrow}</a><a class="hero-secondary" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com especialista ${diagonal}</a></div>
          <p class="hero-location mono">FABRICAMOS NO BRASIL. PENSAMOS NO SEU ESPAÇO.</p>
        </div>
        <div class="hero-media">
          <div class="video-frame">
            <video class="video-frame__video" autoplay muted loop playsinline preload="metadata" poster="/assets/videos/hero/poster.jpg">
              <source src="/assets/videos/hero/hero.mp4" type="video/mp4" />
            </video>
            <span class="video-frame__badge">FACHADA · ESQUINA DA VIA</span>
          </div>
        </div>
      </div>
      <div class="hero-bottom"><span class="mono">TECNOLOGIA PARA SER VISTA.<br/>DESIGN PARA SER SENTIDO.</span><a href="#solucoes" class="scroll-invite"><span class="mono">EXPLORE AS POSSIBILIDADES</span><span class="scroll-arrow">↓</span></a><span class="mono hero-index">01 — 08</span></div>
    </section>

    <section class="led-stage section" id="tecnologia">
      <div class="section-meta mono"><span>EXPERIÊNCIA LED</span><span>EXPLORE A LUZ</span></div>
      <div class="section-heading"><h2 data-reveal>Uma tela que<br/>responde ao <em>seu toque.</em></h2><p data-reveal>Arraste, toque e mude a paleta. Uma demonstração conceitual do nosso painel de LED — não é foto de projeto.</p></div>
      <div class="hero-stage">
        <div class="stage-orbit orbit-one" aria-hidden="true"></div><div class="stage-orbit orbit-two" aria-hidden="true"></div>
        <div class="scene-host" id="led-scene" role="img" aria-label="Demonstração conceitual 3D de um painel LED, não é foto de projeto"><div class="scene-fallback" aria-hidden="true"><div class="fallback-panel"></div></div></div>
        <span class="stage-coordinate mono">ALMO RAEL<br/><b>DESIGN IN MOTION</b></span>
        <span class="stage-cross cross-one" aria-hidden="true">+</span><span class="stage-cross cross-two" aria-hidden="true">+</span>
        <div class="scene-control"><span class="mono">EXPLORE A LUZ</span><div class="mode-buttons" role="group" aria-label="Paletas da demonstração 3D"><button class="mode active" data-mode="0" aria-label="Paleta azul e vermelho" aria-pressed="true"><i></i></button><button class="mode" data-mode="1" aria-label="Paleta azul" aria-pressed="false"><i></i></button><button class="mode" data-mode="2" aria-label="Paleta vermelho e laranja" aria-pressed="false"><i></i></button></div></div>
        <span class="scene-disclaimer mono">DEMONSTRAÇÃO 3D CONCEITUAL · NÃO É FOTO DE PROJETO</span>
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee__track">${marqueeItems.map((s) => `<span>${s}</span><span class="marquee__dot">·</span>`).join('')}${marqueeItems.map((s) => `<span>${s}</span><span class="marquee__dot">·</span>`).join('')}</div></div>

    <section class="credentials" aria-label="Sobre a Almo Rael"><div><strong>20<span>+</span></strong><p>Anos de trajetória<br/>da empresa</p></div><div><strong>~10</strong><p>Anos de experiência<br/>no mercado de LED</p></div><div><strong>Sob medida</strong><p>A tela se adapta ao espaço.<br/>Não o contrário.</p></div><div class="credential-caption mono">DA PRIMEIRA IDEIA<br/>AO SUPORTE PÓS-VENDA ${diagonal}</div></section>

    <section class="solutions section light" id="solucoes">
      <div class="section-meta mono"><span>01 / POSSIBILIDADES</span><span>FEITO PARA O SEU CONTEXTO</span></div>
      <div class="section-heading"><h2 data-reveal>Não é só uma tela.<br/>É uma <em>nova dimensão.</em></h2><p data-reveal>Para viver melhor, comunicar com força ou criar o que ainda não existe. Uma solução completa para cada ideia.</p></div>
      <div class="solucoes">
        <article class="card">
          <figure class="media"><img src="/assets/images/residencial/home-cinema.jpg" alt="Home cinema residencial com tela de LED" loading="lazy" /></figure>
          <div class="card__body">
            <span class="card__num">01</span>
            <h3>Para sua casa</h3>
            <div class="card__list">
              <div class="card__item"><strong>Indoor</strong><p>Salas, home cinemas e espaços sociais com integração ao design do ambiente.</p></div>
              <div class="card__item"><strong>Outdoor</strong><p>Piscinas, varandas e áreas gourmet. Alto brilho e estruturas em alumínio para ambientes externos.</p></div>
              <div class="card__item"><strong>Soluções exclusivas</strong><p>Slim Motion, sistema Lift e tela de enrolar automática: tecnologia que aparece quando você precisa.</p></div>
            </div>
          </div>
        </article>
        <article class="card">
          <figure class="media"><img src="/assets/images/comercial/natuzzi-vitrine.jpg" alt="Tela personalizada na loja Natuzzi Editions" loading="lazy" /></figure>
          <div class="card__body">
            <span class="card__num">02</span>
            <h3>Para seu negócio</h3>
            <div class="pill-group"><span class="pill">Fachadas</span><span class="pill">Vitrines</span><span class="pill">Totens</span><span class="pill">Telas em estabelecimentos</span><span class="pill">Comunicação visual</span></div>
            <p>Aplicações que transformam pontos de contato em pontos de atenção.</p>
          </div>
        </article>
        <article class="card">
          <figure class="media"><img src="/assets/images/projetos-especiais/museu-telas.jpg" alt="Telas de LED personalizadas" loading="lazy" /></figure>
          <div class="card__body">
            <span class="card__num">03</span>
            <h3>Para seu projeto</h3>
            <div class="pill-group"><span class="pill">Formatos especiais</span><span class="pill">Telas curvas · chanfradas</span><span class="pill">Globos · LED transparente</span></div>
            <p>Sua ideia não precisa caber em uma tela convencional.</p>
          </div>
        </article>
      </div>
      <p class="section-note" data-reveal>Uma ideia diferente? É exatamente por isso que somos uma fábrica. <a href="#contato" class="text-link">Projetar minha solução ${arrow}</a></p>
    </section>

    <section class="projetos section" id="projetos">
      <div class="section-meta mono"><span>02 / PROJETOS ESPECIAIS</span><span>TECNOLOGIA FORA DO PADRÃO</span></div>
      <div class="section-heading"><h2 data-reveal>Tecnologia aplicada a<br/>ideias <em>fora do padrão.</em></h2><p data-reveal>Projetos reais da Almo Rael — do residencial aos formatos personalizados.</p></div>
      <div class="gallery">${galleryTiles.map(([src, cap]) => `<figure class="tile"><img src="${src}" alt="${cap}" loading="lazy" /><figcaption>${cap}</figcaption></figure>`).join('')}</div>
    </section>

    <section class="diferenciais section light" id="diferenciais">
      <div class="section-meta mono"><span>03 / DIFERENCIAIS</span><span>QUALIDADE DE DENTRO PARA FORA</span></div>
      <div class="section-heading"><h2 data-reveal>O que você vê começa<br/>no que você <em>não vê.</em></h2></div>
      <div class="diff">${differentials.map(([src, num, title, copy]) => `<article class="diff__item"><figure class="media media--small"><img src="${src}" alt="${title}" loading="lazy" /></figure><span class="diff__num">${num}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>
    </section>

    <section class="engineering" id="engenharia">
      <div class="engineering-inner section">
        <div class="section-meta mono"><span>04 / ENGENHARIA DO IMPACTO</span><span>ARRASTE A PÁGINA. DESCUBRA AS CAMADAS.</span></div>
        <div class="engineering-content"><div class="engineering-visual"><div class="technical-grid" aria-hidden="true"></div><div class="scene-host" id="engineering-scene" role="img" aria-label="Visualização conceitual 3D de um painel horizontal, um painel vertical e faixas de cubos LED"><div class="scene-fallback" aria-hidden="true"><div class="fallback-panel"></div></div></div><div class="technical-scale mono"><span data-layer="0" class="active">PAINEL HORIZONTAL</span><i></i><span data-layer="1">PAINEL VERTICAL</span><i></i><span data-layer="2">CUBOS LED</span></div><p class="engineering-disclaimer mono">ESTUDO VISUAL 3D · AS ESPECIFICAÇÕES VARIAM POR PROJETO</p></div><div class="engineering-copy"><span class="eyebrow mono">TECNOLOGIA POR CAMADAS</span><h2 data-reveal>Cada camada<br/><em>importa.</em></h2><div class="engineering-steps"><article class="engineering-step active"><span class="mono">01</span><div><h3>Estrutura que faz a diferença.</h3><p>Fabricação própria com estruturas em alumínio. Leveza, resistência e acabamento pensados para o seu ambiente.</p></div></article><article class="engineering-step"><span class="mono">02</span><div><h3>Imagem que enfrenta o ambiente.</h3><p>Módulos selecionados para brilho, qualidade de imagem e condições de uso — inclusive em um país tropical.</p></div></article><article class="engineering-step"><span class="mono">03</span><div><h3>Pronta para impressionar.</h3><p>Instalação, configuração de imagem e orientação de uso. Acompanhamento técnico e assistência presencial na garantia.</p></div></article></div></div></div>
      </div>
    </section>

    <section class="process section light" id="processo"><div class="section-meta mono"><span>05 / UMA SOLUÇÃO COMPLETA</span><span>UM SÓ TIME. TODAS AS ETAPAS.</span></div><div class="section-heading"><h2 data-reveal>Você imagina.<br/><em>A gente realiza.</em></h2><p data-reveal>Sem procurar um fornecedor para cada etapa. Do desenvolvimento ao pós-venda, assumimos a responsabilidade pelo resultado.</p></div><div class="process-track"><div class="process-track-line" aria-hidden="true"></div>${[
      ['Escutamos', 'Objetivo, ambiente, medidas e necessidades. Tudo começa entendendo o seu projeto.'],
      ['Desenvolvemos', 'Projeto e proposta personalizados. Visita técnica quando necessária.'],
      ['Fabricamos & instalamos', 'Produção própria, montagem, configuração completa e orientação de uso.'],
      ['Continuamos por perto', 'Suporte técnico e acompanhamento pós-venda. A entrega não é o fim da conversa.'],
    ].map(([title, copy], i) => `<article data-reveal><span class="process-node mono">0${i + 1}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div><div class="process-banner"><span class="mono">NÃO VENDEMOS APENAS EQUIPAMENTOS.</span><p>Entregamos <strong>segurança para o seu projeto.</strong></p>${diagonal}</div></section>

    <section class="cases section" id="cases"><div class="section-meta mono"><span>06 / FORA DA SIMULAÇÃO</span><span>PROJETOS ALMO RAEL</span></div><div class="section-heading"><h2 data-reveal>O nosso trabalho<br/>acontece no<br/><em>mundo real.</em></h2><p data-reveal>Os efeitos desta página são uma experiência digital. Nosso portfólio é feito de instalações reais — com medidas, ambientes e desafios reais.</p></div>${cases.map((c) => `<article class="case"><figure class="media case__media"><img class="${c.top ? 'img--top' : ''}" src="${c.img}" alt="${c.title}" loading="lazy" /></figure><div class="case__body"><span class="case__brand">${c.brand}</span><h3>${c.title}</h3><span class="case__type">${c.type}</span><p>${c.copy}</p></div></article>`).join('')}</section>

    <section class="faq section light" id="duvidas"><div class="section-meta mono"><span>07 / SEM PONTAS SOLTAS</span><span>PERGUNTAS FREQUENTES</span></div><div class="faq-layout"><div><h2 data-reveal>Boa tecnologia.<br/><em>Decisão tranquila.</em></h2><p>Respostas claras para o próximo passo.</p></div><div class="faq-list">${faqs.map(([question, answer], i) => `<details class="faq-item"><summary><span class="mono">0${i + 1}</span><h3>${question}</h3><span class="faq-plus" aria-hidden="true">+</span></summary><div class="faq-answer"><p>${answer}</p></div></details>`).join('')}</div></div></section>

    <section class="contact section" id="contato"><div class="section-meta mono"><span>08 / SEU PROJETO COMEÇA AQUI</span><span>FALE DIRETO COM A FÁBRICA</span></div><div class="contact-layout"><div class="contact-copy"><span class="eyebrow mono"><span class="status-dot"></span> VAMOS CRIAR ALGO EXTRAORDINÁRIO?</span><h2 data-reveal>Seu espaço<br/>tem potencial.<br/><em>Vamos acender?</em></h2><p>Conte a sua ideia. Nossa equipe vai ajudar a encontrar a solução de LED ideal para o seu ambiente.</p><a class="button button-red magnetic" href="${wa}" target="_blank" rel="noopener noreferrer">Conversar pelo WhatsApp ${diagonal}</a><div class="direct-contacts"><a href="tel:+552126685096"><span class="mono">TELEFONE</span>(21) 2668-5096 ${diagonal}</a><a href="mailto:vendas@almorael.com.br"><span class="mono">E-MAIL</span>vendas@almorael.com.br ${diagonal}</a></div><p class="contact-reassurance mono">DESENVOLVIMENTO · FABRICAÇÃO · INSTALAÇÃO · PÓS-VENDA</p></div><form class="form" id="form-orcamento" novalidate>
      <div class="form__head"><p class="form__title">ORÇAMENTO PERSONALIZADO</p><p class="form__intro">Conte sobre o seu projeto.</p></div>
      <div class="form__progress" aria-hidden="true"><div class="form__bar"><span class="form__bar-fill"></span></div><div class="form__steps"><span class="form__step is-active" data-step="1">1</span><span class="form__step" data-step="2">2</span><span class="form__step" data-step="3">3</span></div></div>
      <div class="form__panels">
        <fieldset class="form__panel is-active" data-panel="1"><h4 class="form__panel-title">Quem é você?</h4><div class="form__grid"><label><span>Seu nome *</span><input type="text" name="name" autocomplete="name" maxlength="120" placeholder="Como podemos chamar você?" required /></label><label><span>E-mail *</span><input type="email" name="email" autocomplete="email" maxlength="180" placeholder="voce@email.com" required /></label><label class="form__full"><span>Telefone / WhatsApp *</span><input type="tel" name="phone" autocomplete="tel" maxlength="24" placeholder="(21) 99999-9999" title="Informe um telefone brasileiro válido com DDD." required /></label></div></fieldset>
        <fieldset class="form__panel" data-panel="2"><h4 class="form__panel-title">Sobre o espaço</h4><div class="form__grid"><label><span>Seu perfil</span><select name="profile"><option value="">Selecione</option><option>Cliente residencial</option><option>Empresa / comércio</option><option>Arquiteto(a) / designer</option><option>Construtora / engenharia</option><option>Outro</option></select></label><label><span>Ambiente *</span><select name="environment" required><option value="">Selecione</option><option>Interno</option><option>Externo</option><option>Interno e externo</option></select></label><label><span>Altura estimada (m)</span><input type="number" name="height" min="0.1" step="0.01" placeholder="Ex.: 2,00" /></label><label><span>Largura estimada (m)</span><input type="number" name="width" min="0.1" step="0.01" placeholder="Ex.: 3,50" /></label><label class="form__full"><span>Bairro e cidade de instalação *</span><input type="text" name="location" autocomplete="address-level2" maxlength="160" placeholder="Ex.: Barra da Tijuca, Rio de Janeiro" required /></label></div></fieldset>
        <fieldset class="form__panel" data-panel="3"><h4 class="form__panel-title">A solução</h4><div class="form__grid"><label class="form__full"><span>Solução desejada</span><select name="solution"><option value="">Ainda quero orientação</option><option>Tela residencial</option><option>Tela comercial</option><option>Totem / cavalete</option><option>Posto de combustíveis</option><option>Igreja / auditório</option><option>Projeto especial / solução exclusiva</option></select></label><label class="form__full"><span>Sua ideia</span><textarea name="message" rows="3" maxlength="2500" placeholder="Conte sobre o espaço e o que você quer realizar."></textarea></label></div></fieldset>
      </div>
      <div class="form__nav"><button type="button" class="form__back" hidden>← Voltar</button><button type="button" class="button button-red form__next">Continuar ${arrow}</button><button type="submit" class="button button-dark form__submit" hidden>Continuar no WhatsApp ${arrow}</button></div>
      <p class="form__hint">Seus dados serão incluídos em uma mensagem. O WhatsApp será aberto para você revisar e enviar.</p>
      <p class="form__error" id="form-error" role="alert" hidden>Revise os campos obrigatórios e informe um telefone brasileiro válido com DDD.</p>
    </form></div></section>
  </main>
  <footer class="footer"><div class="footer-top"><a class="brand" href="#inicio" aria-label="Almo Rael — início">${brand}</a><span>Tecnologia com propósito.<br/>Design com presença.</span><div class="footer-social"><a href="https://www.instagram.com/almorael/" target="_blank" rel="noopener noreferrer">Instagram ${diagonal}</a><a href="https://www.youtube.com/@almoraeltecnologiaedesign" target="_blank" rel="noopener noreferrer">YouTube ${diagonal}</a></div></div><div class="footer-bottom mono"><span>© ${new Date().getFullYear()} ALMO RAEL TECNOLOGIA & DESIGN</span><span>VENDA DE SOLUÇÕES PERSONALIZADAS · NÃO REALIZAMOS LOCAÇÃO</span><a href="#inicio">VOLTAR AO TOPO ↑</a></div></footer>
  <a class="floating-contact" href="${wa}" target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp da Almo Rael"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8c-1.4 0-2.7-.35-3.8-1L4 20l1.4-4.2a8 8 0 1 1 14.6-4.3Z" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 8c1 4 3 6 7 7" stroke="currentColor" stroke-width="1.5"/></svg><span>Vamos conversar</span>${diagonal}</a>
`;

initInteractions();
