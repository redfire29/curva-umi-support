<script>
  import { DISCORD_URL } from '../data/profile';
  import { withBase } from '../utils/paths';

  let { locale = 'ja', messages = {} } = $props();

  const t = (key) => messages[key] || key;

  const goTop = () => {
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  };
</script>

<footer
  class="bg-deep-sea/80 border-t border-pearl-white/10 p-[20px_20px] text-pearl-white text-right relative z-20"
>
  <div class="max-w-[1450px] mx-auto">
    <button
      type="button"
      onclick={goTop}
      aria-label={t('back-to-top')}
      class="absolute bottom-[calc(100%+10px)] right-[20px] cursor-pointer group z-40 bg-mint-green rounded-full aspect-square p-[10px] flex items-center justify-center hover:bg-curacao transition-colors duration-300 shadow-lg shadow-mint-green/20"
    >
      <span class="text-[10px] text-deep-sea group-hover:text-white tracking-widest transition-colors">TOP</span>
    </button>
    <div class="flex items-center justify-between max-md:flex-col-reverse">
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        class="group flex items-center gap-[8px] max-md:mt-[10px]"
      >
        <div
          class="flex items-center justify-center w-[30px] h-[30px] bg-white/10 rounded-full md:group-hover:bg-mint-green transition-colors duration-300"
        >
          <img
            src={withBase('/img/discord.svg')}
            class="invert opacity-80 md:group-hover:invert-0 md:group-hover:opacity-100 w-[16px]"
            alt="Discord"
            width="16"
            height="16"
            loading="lazy"
            decoding="async"
          />
        </div>
        <span>うみサポ Discord</span>
      </a>
      <div class="pb-[5px] text-[14px]">
        <p>{t('directions')}</p>
      </div>
    </div>
  </div>
</footer>
