<script>
  import { onMount } from "svelte";
  import {
    DISCORD_URL,
    TWITTER_URL,
    YOUTUBE_URL,
    profileInfo,
    mbtiInfo,
    profileTags,
    videosList,
    memberVideosList,
    shortsList,
    designList,
    historyList,
  } from "../../data/profile";
  import { localePath as buildLocalePath, withBase } from "../../utils/paths";

  let { locale = "ja", messages = {} } = $props();
  const t = (key) => messages[key] || key;

  const INITIAL_HISTORY_LIMIT = 8;

  let contentRef;
  let sentinelRef;

  let playingVideos = $state({});
  let showAllHistory = $state(false);
  let selectedHistoryYear = $state("");

  const playVideo = (id) => {
    playingVideos[id] = true;
  };

  const localePath = (path) => buildLocalePath(locale, path);

  const songlistDateHref = (date) =>
    `${localePath("/songlist")}?date=${encodeURIComponent(date)}`;

  const historyYears = Array.from(
    new Set(historyList.map((item) => item.time.slice(0, 4))),
  ).sort((a, b) => b.localeCompare(a));

  const filteredHistory = $derived.by(() => {
    if (selectedHistoryYear) {
      return historyList.filter((item) =>
        item.time.startsWith(selectedHistoryYear),
      );
    }
    return showAllHistory
      ? historyList
      : historyList.slice(0, INITIAL_HISTORY_LIMIT);
  });

  const bubbles = Array.from({ length: 30 }, (_, i) => {
    const depth = ((i * 37) % 100) / 100;
    const size = Math.round(10 + depth * 40);
    const blur = ((1 - depth) * 2).toFixed(1);
    const duration = (15 + (1 - depth) * 20).toFixed(1);
    const left = ((i * 73) % 100).toFixed(0);
    const delay = (-((i * 19) % 35)).toFixed(1);
    const maxOpacity = (0.2 + depth * 0.5).toFixed(2);
    const drift = (((i * 43) % 80) - 40).toFixed(0);
    return { size, blur, duration, left, delay, maxOpacity, drift };
  });

  const glows = Array.from({ length: 5 }, (_, i) => {
    const size = Math.round(200 + ((i * 67) % 300));
    const left = (((i * 47) % 110) - 10).toFixed(0);
    const top = (((i * 59) % 110) - 10).toFixed(0);
    const duration = (12 + ((i * 23) % 8)).toFixed(1);
    const delay = (-((i * 17) % 10)).toFixed(1);
    return { size, left, top, duration, delay };
  });

  let isHeaderDark = $state(false);

  onMount(() => {
    let headerObserver;
    if (sentinelRef) {
      headerObserver = new IntersectionObserver(
        ([entry]) => {
          const isDark = entry.boundingClientRect.top <= 80;
          isHeaderDark = isDark;
          window.dispatchEvent(
            new CustomEvent("update-header-style", { detail: { isDark } }),
          );
        },
        { rootMargin: "-80px 0px 0px 0px" },
      );
      headerObserver.observe(sentinelRef);
    }

    let revealObserver;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!prefersReducedMotion && contentRef) {
      const revealEls = Array.from(contentRef.querySelectorAll("[data-reveal]"));
      const viewportHeight = window.innerHeight;
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("reveal-pending");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 },
      );

      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top > viewportHeight * 0.92) {
          el.classList.add("reveal-pending");
          revealObserver.observe(el);
        }
      });
    }

    return () => {
      if (headerObserver) headerObserver.disconnect();
      if (revealObserver) revealObserver.disconnect();
    };
  });
</script>

{#snippet youtubePlayIcon(sizeClass)}
  <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
    <svg
      viewBox="0 0 68 48"
      class="{sizeClass} transition-transform duration-300 group-hover:scale-110 drop-shadow-md"
      aria-hidden="true"
    >
      <path
        d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"
        fill="#FF0000"
      ></path>
      <path d="M 45,24 27,14 27,34" fill="#fff"></path>
    </svg>
  </div>
{/snippet}

<div class="overflow-hidden">
  <!-- Hero Section -->
  <section
    class="bg-white fixed top-0 left-0 right-0 h-[280px] md:h-[450px] z-0 flex flex-col justify-center items-center"
  >
    <div class="flex items-center justify-center">
      <img
        src={withBase("/img/logo.jpeg")}
        class="h-[100px] md:h-[150px] w-auto max-w-full object-contain transition-all duration-300"
        alt="Curva Umi Logo"
        width="1500"
        height="500"
        fetchpriority="high"
      />
    </div>
    {#if !isHeaderDark}
      <div
        class="absolute bottom-[20px] left-1/2 -translate-x-1/2 flex flex-col items-center gap-[3px] animate-bounce text-deep-sea opacity-60 pointer-events-none transition-opacity duration-300"
      >
        <span class="text-[9px] font-bold tracking-[0.2em] font-mono">SCROLL</span>
        <span class="text-[10px]">▼</span>
      </div>
    {/if}
  </section>

  <div
    bind:this={contentRef}
    class="relative z-10 bg-[linear-gradient(to_bottom,#002B49,#0077B6)] min-h-screen mt-[280px] md:mt-[450px]"
  >
    <div
      bind:this={sentinelRef}
      class="absolute top-0 w-full h-[1px] pointer-events-none invisible"
    ></div>

    <!-- Wave Divider -->
    <div
      class="absolute top-0 left-0 w-full overflow-hidden leading-[0] transform -translate-y-full"
    >
      <svg
        class="relative block w-full h-[50px] md:h-[100px]"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        viewBox="0 24 150 28"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <path
            id="gentle-wave"
            d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
          />
        </defs>
        <g class="parallax">
          <use class="wave-layer" style="--wave-duration: 20s;" href="#gentle-wave" x="-40" y="0" fill="rgba(0, 43, 73, 0.3)" />
          <use class="wave-layer" style="--wave-duration: 15s;" href="#gentle-wave" x="-40" y="3" fill="rgba(0, 43, 73, 0.5)" />
          <use class="wave-layer" style="--wave-duration: 10s;" href="#gentle-wave" x="-40" y="5" fill="rgba(0, 43, 73, 0.7)" />
          <use class="wave-layer" style="--wave-duration: 6s;" href="#gentle-wave" x="-40" y="7" fill="#002B49" />
        </g>
      </svg>
    </div>

    <div class="py-[40px] px-[10px] pb-[40px] max-w-[1200px] mx-auto">
      <ul class="fixed left-0 right-0 top-0 bottom-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        {#each bubbles as b}
          <li
            class="bubble bg-white/5 border border-white/20 rounded-full aspect-square absolute shadow-[0_0_10px_rgba(255,255,255,0.1)]"
            style="--size: {b.size}px; --blur: {b.blur}px; --duration: {b.duration}s; --left: {b.left}vw; --delay: {b.delay}s; --max-opacity: {b.maxOpacity}; --drift: {b.drift}px;"
          >
            <div
              class="bg-white/30 left-[15%] top-[20%] w-[20%] aspect-square absolute rounded-full filter blur-[1px]"
            ></div>
          </li>
        {/each}
        {#each glows as g}
          <li
            class="bubble-glow bg-mint-green/20 blur-[50px] rounded-full aspect-square absolute pointer-events-none"
            style="--size: {g.size}px; --left: {g.left}vw; --top: {g.top}vh; --duration: {g.duration}s; --delay: {g.delay}s;"
          ></li>
        {/each}
      </ul>

      <div class="relative z-20 space-y-[40px]">
        <!-- Intro Banner -->
        <section class="glass-card p-[20px] md:p-[40px] text-center">
          <div class="flex items-center justify-center gap-[10px] flex-wrap">
            <p
              data-reveal
              class="text-[18px] text-pearl-white whitespace-pre-wrap"
            >
              {t("about-web")}
            </p>
            <a
              data-reveal
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="group"
            >
              <div class="flex items-center gap-[6px]">
                <div
                  class="flex items-center justify-center w-[30px] h-[30px] bg-white/10 rounded-full md:group-hover:bg-mint-green transition-colors duration-300"
                >
                  <img
                    src={withBase("/img/discord.svg")}
                    class="w-[16px] h-[16px] brightness-0 invert md:group-hover:brightness-100 md:group-hover:invert-0 transition-all duration-300"
                    alt="Discord"
                    width="16"
                    height="16"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span>うみサポ Discord</span>
              </div>
            </a>
          </div>
          <div class="flex items-center justify-center mt-[10px]">
            <p
              data-reveal
              class="text-[12px] text-pearl-white/80 whitespace-pre-wrap"
            >
              {t("ps")}
            </p>
          </div>
        </section>

        <!-- About / Profile Section -->
        <section id="about" class="glass-card p-[20px] md:p-[40px] scroll-mt-[80px]">
          <p
            data-reveal
            aria-hidden="true"
            class="text-[28px] md:text-[32px] mb-[20px] text-coral-sun font-bold tracking-[2px]"
          >
            {t("about-h2")}
          </p>
          <div class="md:flex items-start mt-[10px]">
            <div data-reveal class="max-w-[430px] mx-auto w-full">
              <img
                src={withBase("/design/01/picture.jpeg")}
                alt="來羽うみ (Curva Umi)"
                class="w-full h-auto object-cover rounded-lg"
                width="814"
                height="1200"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="flex-1 mt-[15px] md:mt-0 md:ml-[15px] lg:ml-[30px]">
              <h1
                data-reveal
                class="text-[26px] md:text-[30px] font-bold text-coral-sun mb-[10px]"
              >
                <span>{t("name")}</span>
                <span class="text-[18px] md:text-[20px] font-medium ml-[6px]">{t("name-title")}</span>
              </h1>
              <p
                data-reveal
                class="text-[17px] md:text-[18px] text-pearl-white mb-[15px] whitespace-pre-wrap leading-relaxed"
              >
                {t("about")}
              </p>

              <h2 data-reveal class="text-[16px] font-semibold mb-[8px] text-pearl-white/90">
                {t("info")}
              </h2>
              <ul class="grid grid-cols-1 md:grid-cols-2 gap-[8px] mb-[15px]">
                <li
                  data-reveal
                  class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                >
                  <p>{`${t(profileInfo[0].titleKey)}: ${t(profileInfo[0].contentKey)}`}</p>
                </li>
                <li
                  data-reveal
                  class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                >
                  <p>{`${t(profileInfo[1].titleKey)}: ${profileInfo[1].content}`}</p>
                </li>
                <li
                  data-reveal
                  class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                >
                  <p>{`${mbtiInfo.title}: ${mbtiInfo.content}`}</p>
                </li>
                <li
                  data-reveal
                  class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                >
                  <p>{`${t(profileInfo[2].titleKey)}: ${t(profileInfo[2].contentKey)}`}</p>
                </li>
                <li
                  data-reveal
                  class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                >
                  <p>{`${t(profileInfo[3].titleKey)}: ${t(profileInfo[3].contentKey)}`}</p>
                </li>
              </ul>

              <h2 data-reveal class="text-[16px] font-semibold mb-[8px] text-pearl-white/90">
                {t("tag")}
              </h2>
              <ul class="grid grid-cols-1 md:grid-cols-2 gap-[8px] mb-[15px]">
                {#each profileTags as info}
                  <li
                    data-reveal
                    class="p-[6px_12px] border rounded-[5px] border-mint-green/50 bg-white/10 text-[14px]"
                  >
                    <p>{`${t(info.titleKey)}:`}</p>
                    <p>
                      {#each info.content as tag, index}
                        {#if info?.tagLink?.[index]}
                          <a
                            href={info.tagLink[index]}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="border-b border-mint-green text-mint-green hover:text-white transition-colors"
                          >{tag}</a>
                        {:else}
                          <span>{tag}</span>
                        {/if}
                      {/each}
                    </p>
                  </li>
                {/each}
              </ul>

              <div class="flex items-center justify-between flex-wrap gap-[15px] mt-[20px]">
                <div class="flex items-center gap-[10px]">
                  <p data-reveal class="text-[15px] font-medium">{t("social-links")}</p>
                  <ul class="flex items-center gap-[10px]">
                    <li data-reveal>
                      <a
                        href={TWITTER_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="X (Twitter)"
                        class="flex items-center justify-center w-[34px] h-[34px] bg-white/10 rounded-full group md:hover:bg-mint-green transition-colors duration-300"
                      >
                        <img
                          src={withBase("/img/twitter-x.svg")}
                          class="w-[16px] h-[16px] brightness-0 invert md:group-hover:brightness-100 md:group-hover:invert-0 transition-all duration-300"
                          alt="X (Twitter)"
                          width="16"
                          height="16"
                          loading="lazy"
                          decoding="async"
                        />
                      </a>
                    </li>
                    <li data-reveal>
                      <a
                        href={YOUTUBE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube"
                        class="flex items-center justify-center w-[34px] h-[34px] bg-white/10 rounded-full group md:hover:bg-mint-green transition-colors duration-300"
                      >
                        <img
                          src={withBase("/img/youtube.svg")}
                          class="w-[16px] h-[16px] brightness-0 invert md:group-hover:brightness-100 md:group-hover:invert-0 transition-all duration-300"
                          alt="YouTube"
                          width="16"
                          height="16"
                          loading="lazy"
                          decoding="async"
                        />
                      </a>
                    </li>
                  </ul>
                </div>

                <!-- Songlist CTA -->
                <a
                  data-reveal
                  href={localePath("/songlist")}
                  class="inline-flex items-center gap-[8px] px-[20px] py-[10px] rounded-xl bg-mint-green text-deep-sea font-bold text-[15px] hover:bg-coral-sun transition-colors duration-300 shadow-lg shadow-mint-green/20"
                >
                  <span>🎵</span>
                  <span>{t("view-songlist-cta")}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- Featured Videos Section -->
        <section id="covered" class="glass-card p-[20px] md:p-[40px] scroll-mt-[80px]">
          <div class="flex items-center justify-between flex-wrap gap-[10px] mb-[20px]">
            <h2
              data-reveal
              class="text-[28px] md:text-[32px] text-coral-sun font-bold tracking-[2px]"
            >
              {t("covered-h2")}
            </h2>
            <a
              data-reveal
              href={localePath("/songlist")}
              class="text-[14px] font-medium text-mint-green hover:text-white border border-mint-green/40 hover:border-mint-green px-[14px] py-[6px] rounded-lg transition-colors"
            >
              {t("view-songlist-cta")} →
            </a>
          </div>

          <div class="flex flex-col gap-[20px]">
            {#if videosList.length > 0}
              <div
                data-reveal
                class="w-full aspect-video rounded-xl overflow-hidden shadow-lg border border-mint-green/30 bg-black relative"
              >
                {#if playingVideos[videosList[0].id]}
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videosList[0].id}?autoplay=1`}
                    title={videosList[0].title}
                    class="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                {:else}
                  <button
                    type="button"
                    class="w-full h-full relative block cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-green focus-visible:ring-offset-2 focus-visible:ring-offset-deep-sea"
                    onclick={() => playVideo(videosList[0].id)}
                    aria-label={`${t("play-video")}: ${videosList[0].title}`}
                  >
                    <img
                      src={`https://img.youtube.com/vi/${videosList[0].id}/hqdefault.jpg`}
                      alt={videosList[0].title}
                      class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      width="480"
                      height="360"
                    />
                    {@render youtubePlayIcon("w-[68px] h-[48px]")}
                  </button>
                {/if}
              </div>
            {/if}

            {#if videosList.length > 1}
              <div class="grid grid-cols-1 md:grid-cols-2 gap-[15px]">
                {#each videosList.slice(1) as video, i}
                  <div
                    data-reveal
                    style={`--reveal-delay: ${i * 100}ms;`}
                    class="w-full aspect-video rounded-xl overflow-hidden shadow-lg border border-white/20 hover:border-mint-green transition-colors bg-black relative"
                  >
                    {#if playingVideos[video.id]}
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
                        title={video.title}
                        class="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowfullscreen
                      ></iframe>
                    {:else}
                      <button
                        type="button"
                        class="w-full h-full relative block cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-green focus-visible:ring-offset-2 focus-visible:ring-offset-deep-sea"
                        onclick={() => playVideo(video.id)}
                        aria-label={`${t("play-video")}: ${video.title}`}
                      >
                        <img
                          src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                          alt={video.title}
                          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                          width="480"
                          height="360"
                        />
                        {@render youtubePlayIcon("w-[60px] h-[42px]")}
                      </button>
                    {/if}
                  </div>
                {/each}
              </div>
            {/if}

            {#if shortsList.length > 0}
              <div class="mt-[10px]">
                <h3
                  data-reveal
                  class="text-[20px] mb-[15px] text-coral-sun font-bold tracking-[1px]"
                >
                  {t("shorts-h3")}
                </h3>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-[15px]">
                  {#each shortsList as short, i}
                    <div
                      data-reveal
                      style={`--reveal-delay: ${i * 100}ms;`}
                      class="w-full aspect-[9/16] rounded-xl overflow-hidden shadow-lg border border-white/20 hover:border-mint-green transition-colors bg-black relative"
                    >
                      {#if playingVideos[short.id]}
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${short.id}?autoplay=1`}
                          title={short.title}
                          class="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowfullscreen
                        ></iframe>
                      {:else}
                        <button
                          type="button"
                          class="w-full h-full relative block cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-green focus-visible:ring-offset-2 focus-visible:ring-offset-deep-sea"
                          onclick={() => playVideo(short.id)}
                          aria-label={`${t("play-video")}: ${short.title}`}
                        >
                          <img
                            src={`https://img.youtube.com/vi/${short.id}/hqdefault.jpg`}
                            alt={short.title}
                            class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                            width="480"
                            height="360"
                          />
                          {@render youtubePlayIcon("w-[48px] h-[34px]")}
                        </button>
                      {/if}
                    </div>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        </section>

        <!-- Member Exclusive Videos Section -->
        <section id="members" class="glass-card p-[20px] md:p-[40px] scroll-mt-[80px]">
          <h2
            data-reveal
            class="text-[28px] md:text-[32px] text-coral-sun font-bold tracking-[2px] mb-[15px]"
          >
            {t("members-only-h2")}
          </h2>
          <p data-reveal class="text-pearl-white mb-[20px]">
            {t("member-exclusive-desc")}
          </p>

          {#if memberVideosList.length > 0}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-[15px]">
              {#each memberVideosList as video, i}
                <a
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal
                  style={`--reveal-delay: ${i * 100}ms;`}
                  class="relative block w-full aspect-video rounded-xl overflow-hidden shadow-lg border border-white/20 hover:border-mint-green transition-all duration-300 bg-black group"
                >
                  <img
                    src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                    alt={video.title}
                    class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                    width="480"
                    height="360"
                  />
                  {@render youtubePlayIcon("w-[60px] h-[42px]")}
                </a>
              {/each}
            </div>
          {/if}
        </section>

        <!-- Visual Design Section -->
        <section id="design" class="glass-card p-[20px] md:p-[40px] scroll-mt-[80px]">
          <h2
            data-reveal
            class="text-[28px] md:text-[32px] mb-[20px] text-coral-sun font-bold tracking-[2px]"
          >
            {t("design-h2")}
          </h2>

          <div class="space-y-[30px]">
            {#each designList as design, index}
              <div>
                <h3 data-reveal class="text-[20px] font-bold text-pearl-white mb-[10px]">
                  {t(design.titleKey)}
                </h3>
                <div data-reveal class="py-[10px]">
                  <ul class="bg-white/5 flex items-center max-md:flex-col gap-[10px] p-[10px] rounded-lg">
                    {#each design.images as img, imgIdx}
                      <li class="flex-1">
                        <img
                          src={img.src}
                          alt={`${t("design-img-alt")} ${imgIdx + 1}`}
                          width={img.width}
                          height={img.height}
                          class="max-h-[500px] w-auto object-contain mx-auto rounded"
                          loading="lazy"
                          decoding="async"
                        />
                      </li>
                    {/each}
                  </ul>
                </div>

                {#if design.members.length > 0}
                  <div class="mt-[15px]">
                    <h4 class="text-[16px] font-semibold mb-[10px] border-b border-pearl-white/30 pb-[8px]">
                      {t("design-member")}
                    </h4>
                    <ul class="grid md:grid-cols-2 gap-[12px]">
                      {#each design.members as member}
                        <li data-reveal class="bg-white/5 rounded-lg p-[12px]">
                          <p class="text-[13px] text-mint-green font-medium">{t(member.roleKey)}</p>
                          <div class="flex items-center justify-between pt-[6px] gap-x-[10px]">
                            <p class="font-medium text-pearl-white">{member.name}</p>
                            <ul class="flex items-center gap-[8px]">
                              {#if member.twitter}
                                <li>
                                  <a
                                    href={member.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${member.name} X (Twitter)`}
                                    class="flex items-center justify-center w-[30px] h-[30px] bg-white/10 rounded-full group md:hover:bg-mint-green transition-colors duration-300"
                                  >
                                      <img
                                        src={withBase("/img/twitter-x.svg")}
                                        class="w-[16px] h-[16px] brightness-0 invert md:group-hover:brightness-100 md:group-hover:invert-0 transition-all duration-300"
                                      alt="X (Twitter)"
                                      width="16"
                                      height="16"
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  </a>
                                </li>
                              {/if}
                              {#if member.youtube}
                                <li>
                                  <a
                                    href={member.youtube}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${member.name} YouTube`}
                                    class="flex items-center justify-center w-[30px] h-[30px] bg-white/10 rounded-full group md:hover:bg-mint-green transition-colors duration-300 text-pearl-white"
                                  >
                                      <img
                                        src={withBase("/img/youtube.svg")}
                                        class="w-[16px] h-[16px] brightness-0 invert md:group-hover:brightness-100 md:group-hover:invert-0 transition-all duration-300"
                                      alt="YouTube"
                                      width="16"
                                      height="16"
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  </a>
                                </li>
                              {/if}
                            </ul>
                          </div>
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/if}

                {#if index < designList.length - 1}
                  <div class="h-[1px] w-full bg-pearl-white/20 mt-[20px]"></div>
                {/if}
              </div>
            {/each}
          </div>
        </section>

        <!-- History Section -->
        <section id="history" class="glass-card p-[20px] md:p-[40px] scroll-mt-[80px]">
          <div class="flex items-center justify-between flex-wrap gap-[12px] mb-[20px]">
            <h2
              data-reveal
              class="text-[28px] md:text-[32px] text-coral-sun font-bold tracking-[2px]"
            >
              {t("about-history")}
            </h2>

            <!-- Year Filter -->
            <div class="flex flex-wrap items-center gap-[6px]">
              <button
                type="button"
                onclick={() => {
                  selectedHistoryYear = "";
                }}
                class="px-[10px] py-[4px] rounded-lg text-[12px] font-medium border transition-colors cursor-pointer {selectedHistoryYear === ''
                  ? 'bg-mint-green text-deep-sea border-transparent'
                  : 'bg-white/5 text-pearl-white/80 border-white/15 hover:bg-white/10'}"
              >
                {t("history-filter-all")}
              </button>
              {#each historyYears as year}
                <button
                  type="button"
                  onclick={() => {
                    selectedHistoryYear = year;
                  }}
                  class="px-[10px] py-[4px] rounded-lg text-[12px] font-medium border transition-colors cursor-pointer {selectedHistoryYear === year
                    ? 'bg-mint-green text-deep-sea border-transparent'
                    : 'bg-white/5 text-pearl-white/80 border-white/15 hover:bg-white/10'}"
                >
                  {year}{t("year-unit")}
                </button>
              {/each}
            </div>
          </div>

          <ul class="relative border-l border-mint-green/30 ml-[10px] space-y-[24px]">
            {#each filteredHistory as history (history.time + history.contentKey)}
              <li class="relative pl-[30px] group">
                <div
                  class="absolute left-[-5px] top-[8px] w-[10px] h-[10px] rounded-full bg-mint-green shadow-[0_0_10px_rgba(152,226,198,0.5)] transition-all duration-300 group-hover:scale-[1.5] group-hover:shadow-[0_0_15px_rgba(152,226,198,0.8)] group-hover:bg-white"
                ></div>
                <p class="text-[14px] text-mint-green mb-[4px] font-bold tracking-wider">
                  {history.time}
                </p>
                <div class="text-[15px] md:text-[16px] text-pearl-white flex flex-wrap items-center gap-[8px]">
                  {#if history.link}
                    <a
                      href={history.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="hover:text-mint-green transition-colors inline-flex items-center gap-1"
                    >
                      <span>{t(history.contentKey)}</span>
                      <svg
                        class="w-3 h-3 opacity-70 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        ></path>
                      </svg>
                    </a>
                  {:else}
                    <p>{t(history.contentKey)}</p>
                  {/if}

                  {#if history.songlistDate}
                    <a
                      href={songlistDateHref(history.songlistDate)}
                      class="inline-flex items-center gap-[4px] px-[8px] py-[2px] rounded-md text-[12px] font-medium bg-mint-green/15 text-mint-green border border-mint-green/30 hover:bg-mint-green hover:text-deep-sea transition-colors"
                    >
                      <span>🎵</span>
                      <span>{t("view-in-songlist")}</span>
                    </a>
                  {/if}
                </div>
              </li>
            {/each}
          </ul>

          {#if !selectedHistoryYear && historyList.length > INITIAL_HISTORY_LIMIT}
            <div class="mt-[25px] text-center">
              <button
                type="button"
                onclick={() => {
                  showAllHistory = !showAllHistory;
                }}
                class="px-[20px] py-[8px] rounded-xl text-[14px] font-medium bg-white/10 hover:bg-mint-green hover:text-deep-sea border border-mint-green/30 hover:border-transparent transition-colors cursor-pointer"
              >
                {#if showAllHistory}
                  {t("history-show-recent")}
                {:else}
                  {t("history-show-all")} ({historyList.length})
                {/if}
              </button>
            </div>
          {/if}
        </section>
      </div>
    </div>
  </div>
</div>

<style>
  @media (max-width: 767px) {
    .bubble:nth-child(n + 16) {
      display: none;
    }
    .bubble-glow:nth-child(n + 3) {
      display: none;
    }
  }

  .bubble {
    width: var(--size);
    left: var(--left);
    filter: blur(var(--blur));
    animation: bubbleRise var(--duration) linear infinite;
    animation-delay: var(--delay);
    will-change: transform, opacity;
  }
  @keyframes bubbleRise {
    0% {
      transform: translate3d(0, 110vh, 0);
      opacity: 0;
    }
    15% {
      opacity: var(--max-opacity, 0.4);
    }
    85% {
      opacity: var(--max-opacity, 0.4);
    }
    100% {
      transform: translate3d(var(--drift, 0px), -15vh, 0);
      opacity: 0;
    }
  }

  .bubble-glow {
    width: var(--size);
    left: var(--left);
    top: var(--top);
    animation: glowPulse var(--duration) ease-in-out infinite alternate;
    animation-delay: var(--delay);
    will-change: transform, opacity;
  }
  @keyframes glowPulse {
    0% {
      transform: translate3d(0, 0, 0);
      opacity: 0.25;
    }
    100% {
      transform: translate3d(50px, 40px, 0);
      opacity: 0.5;
    }
  }
</style>
