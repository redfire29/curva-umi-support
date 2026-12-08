<script>
  import { fly } from "svelte/transition";
  let { isMobile, currentSong, isOpen, onClose, messages = {} } = $props();
  const t = (key) => messages[key] || key;

  const parseTimestamp = (raw) => {
    if (!raw) return "0";
    if (/^\d+s?$/.test(raw)) {
      return raw.replace(/s$/, "");
    }
    const hms = raw.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
    if (!hms) return "0";
    const hours = Number(hms[1] || 0);
    const mins = Number(hms[2] || 0);
    const secs = Number(hms[3] || 0);
    return String(hours * 3600 + mins * 60 + secs);
  };

  const parsedVideo = $derived.by(() => {
    if (!currentSong?.originalLink) return { id: "", start: "0" };
    try {
      const url = new URL(currentSong.originalLink);
      let id = "";
      if (url.hostname.includes("youtu.be")) {
        id = url.pathname.slice(1).split("/")[0] || "";
      } else if (url.pathname.startsWith("/live/")) {
        id = url.pathname.split("/live/")[1]?.split("/")[0] || "";
      } else if (url.pathname.startsWith("/shorts/")) {
        id = url.pathname.split("/shorts/")[1]?.split("/")[0] || "";
      } else if (url.pathname.startsWith("/embed/")) {
        id = url.pathname.split("/embed/")[1]?.split("/")[0] || "";
      } else {
        id = url.searchParams.get("v") || "";
      }
      const start = parseTimestamp(url.searchParams.get("t") || url.searchParams.get("start"));
      return { id, start };
    } catch {
      const idMatch = currentSong.originalLink.match(/(?:v=|youtu\.be\/|\/live\/)([^&?/]+)/);
      const timeMatch = currentSong.originalLink.match(/[?&]t=([^&]+)/);
      return {
        id: idMatch ? idMatch[1] : "",
        start: parseTimestamp(timeMatch ? timeMatch[1] : "0"),
      };
    }
  });

  const iframeID = $derived(parsedVideo.id);
  const iframeStart = $derived(parsedVideo.start);

  let isExpanded = $state(false);

  // Portal Action
  function portal(node) {
    let target = document.body;
    target.appendChild(node);
    return {
      destroy() {
        if (node.parentNode) node.parentNode.removeChild(node);
      },
    };
  }

  // Touch logic for mobile drawer
  let touchStartY = 0;
  let touchStartX = 0;
  let ignoreClick = false;

  const onTouchStart = (e) => {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    ignoreClick = false;
  };

  const onTouchEnd = (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const touchEndX = e.changedTouches[0].clientX;
    const diffY = touchEndY - touchStartY;
    const diffX = touchEndX - touchStartX;
    const minSwipeDistance = 40;

    if (Math.abs(diffY) > minSwipeDistance && Math.abs(diffY) > Math.abs(diffX) * 1.5) {
      ignoreClick = true;
      setTimeout(() => { ignoreClick = false; }, 300);
      isExpanded = diffY < 0;
    }
  };

  const toggleFullPlayer = () => {
    if (ignoreClick) {
      ignoreClick = false;
      return;
    }
    isExpanded = !isExpanded;
  };

  const handleClose = (e) => {
    if (e) e.stopPropagation();
    isExpanded = false;
    if (onClose) onClose();
  };

  $effect(() => {
    if (!isMobile || !isOpen || typeof window === "undefined") return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (isExpanded) {
        isExpanded = false;
      } else {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });
</script>

{#if !isMobile}
  <!-- Desktop Player -->
  <div class="hidden lg:block">
    <div class="sticky top-[90px] space-y-[20px]">
      <div class="glass-card overflow-hidden shadow-2xl">
        {#if !iframeID}
          <div class="aspect-video w-full bg-black/40 flex flex-col items-center justify-center text-pearl-white/60 px-[20px] text-center">
            <span class="text-[40px] mb-[10px]">🎵</span>
            <p class="text-[13px]">{t("player-empty-hint")}</p>
          </div>
        {:else}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${iframeID}?autoplay=1&start=${iframeStart}`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowfullscreen
            title={currentSong?.songName || "YouTube video player"}
            class="w-full aspect-video bg-black"
          ></iframe>
        {/if}
      </div>

      {#if currentSong}
        <div class="glass-card p-[20px]">
          <h2 class="text-[18px] font-bold text-mint-green mb-[5px]">{t("now-playing")}</h2>
          <p class="text-[16px] font-medium mb-[5px]">{currentSong.songName}</p>
          {#if currentSong.singer}
            <p class="text-[14px] text-pearl-white/70 mb-[15px]">{currentSong.singer}</p>
          {/if}
          <div class="flex bg-white/5 rounded p-[10px] items-center gap-[10px]">
            <span class="text-[12px]" aria-hidden="true">📅</span>
            <p class="text-[13px]">{currentSong.date}</p>
            <a
              href={currentSong.originalLink}
              target="_blank"
              rel="noopener noreferrer"
              class="ml-auto text-[12px] text-mint-green hover:text-white hover:underline"
            >{t("original-stream")}</a>
          </div>
        </div>
      {/if}
    </div>
  </div>
{:else if isOpen}
  <!-- Mobile Player Drawer -->
  <div use:portal>
    <div
      in:fly={{ y: 120, duration: 250 }}
      out:fly={{ y: 120, duration: 200 }}
      class="fixed z-[999] transition-all duration-300 ease-out bg-[#002B49] border-t border-mint-green/30 shadow-[0_-5px_20px_rgba(0,0,0,0.5)] flex flex-col font-sans bottom-0 left-0 right-0 {isExpanded ? 'h-[100dvh] rounded-none' : 'h-[100px] rounded-t-none border-t-0'}"
    >
      <!-- Handle -->
      <button
        type="button"
        class="absolute left-0 right-0 flex justify-center items-center z-20 cursor-pointer h-[30px] transition-all duration-300 touch-none {isExpanded ? 'top-[10px]' : '-top-[30px]'}"
        onclick={toggleFullPlayer}
        ontouchstart={onTouchStart}
        ontouchend={onTouchEnd}
        aria-label={isExpanded ? t("player-collapse") : t("player-expand")}
        aria-expanded={isExpanded}
      >
        <div class="flex flex-col items-center justify-center gap-[4px] bg-[#002B49] border-t border-x border-mint-green/30 px-[20px] h-full shadow-[0_-5px_10px_rgba(0,0,0,0.3)] transition-all duration-300 {isExpanded ? 'rounded-full px-0 bg-white/10 border-none' : 'rounded-t-xl w-[120px]'}">
          <div class="w-[30px] h-[4px] rounded-full bg-pearl-white/40 mt-[2px] transition-colors {isExpanded ? 'hidden' : ''}"></div>
          <svg class="size-[20px] text-pearl-white transition-transform duration-300 {isExpanded ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </div>
      </button>

      <!-- Close Button -->
      <button
        type="button"
        class="absolute right-[15px] top-[15px] z-30 w-[30px] h-[30px] flex items-center justify-center bg-black/20 rounded-full cursor-pointer hover:bg-red-500/20 active:scale-95 transition-all"
        onclick={handleClose}
        aria-label={t("player-close")}
      >
        <span class="text-[14px] text-pearl-white hover:text-red-400">✕</span>
      </button>

      <!-- Content -->
      <div class="flex-1 flex gap-[15px] p-[10px] transition-all duration-300 overflow-hidden {isExpanded ? 'flex-col items-center justify-start pt-[60px]' : 'flex-row items-center h-full'} w-full">
        <div class="bg-black rounded-lg overflow-hidden flex-shrink-0 relative transition-all duration-300 shadow-xl {isExpanded ? 'w-full aspect-video max-h-[60vh]' : 'h-full aspect-video'}">
          {#if iframeID}
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${iframeID}?autoplay=1&start=${iframeStart}`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowfullscreen
              title={currentSong?.songName || "YouTube video player"}
              class="w-full h-full"
            ></iframe>
          {/if}
          {#if !isExpanded}
            <button
              type="button"
              class="absolute top-0 left-0 w-full h-full bg-transparent cursor-pointer"
              onclick={toggleFullPlayer}
              aria-label={t("player-expand")}
            ></button>
          {/if}
        </div>

        <div
          class="flex flex-col overflow-hidden transition-all duration-300 touch-none {isExpanded ? 'items-center text-center w-full px-[20px]' : 'flex-1 justify-center items-start'}"
          ontouchstart={onTouchStart}
          ontouchend={onTouchEnd}
        >
          {#if !isExpanded}
            <button
              type="button"
              onclick={toggleFullPlayer}
              class="text-left w-full cursor-pointer"
            >
              <p class="font-bold text-mint-green w-full text-[14px] truncate">
                {currentSong?.songName || t("unknown-song")}
              </p>
              <p class="text-pearl-white/70 w-full text-[12px] truncate">
                {currentSong?.singer}
              </p>
            </button>
          {:else}
            <p class="font-bold text-mint-green w-full text-[20px] mb-[5px] whitespace-normal">
              {currentSong?.songName || t("unknown-song")}
            </p>
            <p class="text-pearl-white/70 w-full text-[16px] whitespace-normal">
              {currentSong?.singer}
            </p>

            <div class="mt-[20px] flex flex-col items-center gap-[20px] animate-fadeIn w-full">
              <div class="flex gap-[10px] items-center">
                <span class="text-[12px] bg-white/10 px-[10px] py-[4px] rounded">{currentSong?.date}</span>
                {#if currentSong?.originalLink}
                  <a
                    href={currentSong.originalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-[12px] text-mint-green hover:text-white hover:underline flex items-center gap-[5px]"
                  >
                    <span aria-hidden="true">🔗</span>
                    <span>{t("original-stream")}</span>
                  </a>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}
