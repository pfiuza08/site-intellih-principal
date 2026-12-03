(function () {
  'use strict';
  // Estilos adicionais exclusivos da edição de estreia; CSS mobile aprovado permanece inalterado.
  if (document.querySelector('.editorial-figure')) {
    const style = document.createElement('style');
    style.textContent = '.editorial-figure{margin:0;min-width:0}.editorial-figure .image-credit{color:#4d4a46;font-size:11px;font-weight:500;line-height:1.45;margin:6px 0 0}.lead-card .editorial-figure .image-credit{margin-bottom:4px}.article-media .editorial-figure .image-credit{font-size:12px;margin-top:8px}.article-media .image-credit a{text-decoration:underline;text-underline-offset:2px;color:#844016}.story-card[hidden]{display:none!important}';
    document.head.appendChild(style);
  }
  const menu = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-primary-nav]');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const opened = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(opened));
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }
    });
  }
  const toggle = document.querySelector('[data-search-toggle]');
  const panel = document.querySelector('[data-search-panel]');
  const form = document.querySelector('[data-search-form]');
  const input = form?.querySelector('input');
  // Compatibilidade com o cabeçalho dos artigos publicados antes da busca global.
  if (form && input) {
    form.action = '/revista/busca';
    form.method = 'get';
    input.name = 'q';
    input.maxLength = 200;
    input.placeholder = 'Busque em toda a Revista';
    const label = form.querySelector('label');
    if (label) label.textContent = 'Buscar em todo o acervo da Revista';
    const hint = panel?.querySelector('.search-hint');
    if (hint) hint.textContent = 'Pesquise títulos, assuntos e palavras-chave em todas as editorias.';
  }
  if (toggle && panel && form) {
    toggle.addEventListener('click', () => {
      const opened = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(opened));
      if (opened) input?.focus();
    });
    panel.addEventListener('keydown', e => {
      if(e.key === 'Escape') { panel.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); toggle.focus(); }
    });
  } else if (toggle) {
    toggle.addEventListener('click', () => { location.href = '/revista/busca'; });
  }
})();
