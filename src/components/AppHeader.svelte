<script>
  import { onMount } from 'svelte';
  import { slide } from 'svelte/transition';

  let { locale = 'ja', messages = {}, isDark = false, isSonglist = false } = $props();

  const t = (key) => messages[key] || key;
  let isScrolled = $state(isDark);
  let mobileMenuOpen = $state(false);

  const handleHeaderStyle = (event) => {
    if (isDark) return;
    isScrolled = event.detail.isDark;
  };

  onMount(() => {
    window.addEventListener('update-header-style', handleHeaderStyle);
    return () => {
      window.removeEventListener('update-header-style', handleHeaderStyle);
    };
  });

  const localePath = (path) => {
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    const prefix = locale === 'ja' ? '' : '/zh';
    const base = '/curva-umi-support';
    let url = `${base}${prefix}/${cleanPath}`;
    if (!url.endsWith('/')) url += '/';
    return url.replace(/\/+/g, '/');
  };

  const anchorHref = (id) => (isSonglist ? `${localePath('/')}#${id}` : `#${id}`);

  const sectionAnchors = [
    { id: 'about', key: 'nav-about' },
    { id: 'covered', key: 'nav-covered' },
    { id: 'design', key: 'nav-design' },
    { id: 'history', key: 'nav-history' },
  ];

  const localeOptions = [
    { code: 'ja', label: '日本語' },
    { code: 'zh', label: '繁中' },
  ];

  const switchLocale = (newLocale) => {
    const currentPath = window.location.pathname;
    const base = '/curva-umi-support';

    let relativePath = currentPath;
    if (currentPath.startsWith(base)) {
      relativePath = currentPath.slice(base.length);
    }

    if (relativePath.startsWith('/zh/')) {
      relativePath = relativePath.slice(3);
    } else if (relativePath === '/zh') {
      relativePath = '/';
    }

    const newPrefix = newLocale === 'ja' ? '' : '/zh';
    const newPath = `${base}${newPrefix}${relativePath}`.replace(/\/+/g, '/');
    const newUrl = `${newPath}${window.location.search}${window.location.hash}`;

    window.location.href = newUrl;
  };
</script>

<header
  class="fixed left-0 right-0 top-0 backdrop-blur-sm border-b transition-colors duration-300 z-40 {isScrolled ? 'bg-deep-sea/90 border-pearl-white/20' : 'bg-white/90 border-gray-200'}"
>
  <nav aria-label="Main Navigation" class="flex items-center justify-between px-[15px] md:px-[20px] py-[10px] max-w-[1450px] mx-auto">
    <div class="flex items-center gap-[15px] md:gap-[24px]">
      <a
        href={localePath('/')}
        class="font-bold tracking-wide transition-colors duration-300 {isScrolled ? 'text-pearl-white hover:text-mint-green' : 'text-deep-sea hover:text-curacao'}"
      >{t('nav-home')}</a>

      <!-- Desktop Section Anchors -->
      <ul class="hidden md:flex items-center gap-[16px]">
        {#each sectionAnchors as anchor}
          <li>
            <a
              href={anchorHref(anchor.id)}
              class="block relative text-[14px] transition-colors duration-300 {isScrolled ? 'text-pearl-white/85 hover:text-mint-green after:bg-mint-green' : 'text-deep-sea/80 hover:text-curacao after:bg-deep-sea'} after:h-[1px] after:absolute after:top-full after:left-0 after:right-full after:transition-all after:duration-300 hover:after:right-0"
            >{t(anchor.key)}</a>
          </li>
        {/each}
      </ul>
    </div>

    <div class="flex items-center gap-[8px] md:gap-[12px]">
      <a
        href={localePath('/songlist')}
        class="block relative text-[14px] md:text-[15px] font-medium px-[8px] py-[4px] transition-colors duration-300 {isScrolled ? (isSonglist ? 'text-mint-green' : 'text-pearl-white hover:text-mint-green') : 'text-deep-sea hover:text-curacao'} after:h-[1px] after:absolute after:top-full after:left-0 after:right-full after:transition-all after:duration-300 md:hover:after:right-0 {isScrolled ? 'after:bg-mint-green' : 'after:bg-deep-sea'}"
      >{t('song-list')}</a>

      <div class="flex items-center">
        {#each localeOptions as opt (opt.code)}
          {#if locale !== opt.code}
            <button
              type="button"
              onclick={() => switchLocale(opt.code)}
              class="bg-transparent border rounded px-[10px] py-[4px] mx-[4px] cursor-pointer transition-colors duration-300 text-[13px] {isScrolled ? 'text-pearl-white border-pearl-white/30 hover:bg-mint-green hover:text-deep-sea hover:border-mint-green' : 'text-deep-sea border-deep-sea/30 hover:bg-deep-sea hover:text-white hover:border-deep-sea'}"
            >
              {opt.label}
            </button>
          {/if}
        {/each}
      </div>

      <!-- Mobile Hamburger Button -->
      <button
        type="button"
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
        aria-expanded={mobileMenuOpen}
        aria-label={mobileMenuOpen ? t('nav-menu-close') : t('nav-menu-open')}
        class="md:hidden p-[6px] rounded border transition-colors duration-300 {isScrolled ? 'text-pearl-white border-pearl-white/30 hover:bg-white/10' : 'text-deep-sea border-deep-sea/30 hover:bg-deep-sea/10'}"
      >
        <svg class="w-[20px] h-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          {#if mobileMenuOpen}
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          {:else}
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          {/if}
        </svg>
      </button>
    </div>
  </nav>

  <!-- Mobile Section Anchor Dropdown -->
  {#if mobileMenuOpen}
    <div
      transition:slide={{ duration: 200 }}
      class="md:hidden border-t px-[20px] py-[12px] {isScrolled ? 'border-pearl-white/15 bg-deep-sea/95' : 'border-gray-200 bg-white/95'}"
    >
      <ul class="grid grid-cols-2 gap-[8px]">
        {#each sectionAnchors as anchor}
          <li>
            <a
              href={anchorHref(anchor.id)}
              onclick={() => (mobileMenuOpen = false)}
              class="block px-[12px] py-[8px] rounded-lg text-[14px] font-medium text-center transition-colors {isScrolled ? 'text-pearl-white bg-white/5 hover:bg-mint-green hover:text-deep-sea' : 'text-deep-sea bg-deep-sea/5 hover:bg-deep-sea hover:text-white'}"
            >{t(anchor.key)}</a>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</header>
