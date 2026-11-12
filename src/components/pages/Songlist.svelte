<script>
  import { onMount } from "svelte";
  import { slide } from "svelte/transition";
  import { gsap } from "gsap";
  import YoutubePlayer from "../YoutubePlayer.svelte";
  import { useSonglist } from "../../composables/useSonglist.svelte.js";

  let { locale = "ja", messages = {}, songListArray = [] } = $props();
  const t = (key) => messages[key] ?? key;

  let contentRef;
  let wave1, wave2;
  let filterPanelHeight = $state(0);

  const songlistState = useSonglist(songListArray);

  let currentPlayingUrl = $state("");
  let currentSong = $state(null);
  let isMobile = $state(false);
  let iframeShow = $state(false);
  let filterExpanded = $state(true);

  const changeYoutube = (url, song, listContext) => {
    currentPlayingUrl = url;
    currentSong = {
      ...song,
      date: listContext?.date || "",
      originalLink: url,
    };
    iframeShow = true;
  };

  const handlePlayerClose = () => {
    iframeShow = false;
    currentPlayingUrl = "";
  };

  const checkMobile = () => {
    const mobileCheck = window.innerWidth < 1024;
    if (isMobile !== mobileCheck) {
      isMobile = mobileCheck;
      filterExpanded = !isMobile;
    }
  };

  onMount(() => {
    isMobile = window.innerWidth < 1024;
    filterExpanded = !isMobile;
    window.addEventListener("resize", checkMobile);

    if (wave1)
      gsap.fromTo(
        wave1,
        { attr: { x: -40 } },
        { attr: { x: 136 }, duration: 20, repeat: -1, ease: "linear" },
      );
    if (wave2)
      gsap.fromTo(
        wave2,
        { attr: { x: -40 } },
        { attr: { x: 136 }, duration: 15, repeat: -1, ease: "linear" },
      );

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  });
</script>

{#snippet heartIcon(filled)}
  {#if filled}
    <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 96 960 960" width="20" fill="currentColor" aria-hidden="true">
      <path d="m480 935-41-37q-106-97-175-167.5t-110-126Q113 549 96.5 504T80 413q0-90 60.5-150.5T290 202q57 0 105.5 27t84.5 78q42-54 89-79.5T670 202q89 0 149.5 60.5T880 413q0 46-16.5 91T806 604.5q-41 55.5-110 126T521 898l-41 37Z"/>
    </svg>
  {:else}
    <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 96 960 960" width="20" fill="currentColor" aria-hidden="true">
      <path d="m480 935-41-37q-106-97-175-167.5t-110-126Q113 549 96.5 504T80 413q0-90 60.5-150.5T290 202q57 0 105.5 27t84.5 78q42-54 89-79.5T670 202q89 0 149.5 60.5T880 413q0 46-16.5 91T806 604.5q-41 55.5-110 126T521 898l-41 37Zm0-79q101-91 165.5-157T710 615q25-37 42.5-77t17.5-85q0-61-41-102t-102-41q-39 0-74 19t-59 56q-24-37-59-56t-74-19q-61 0-102 41t-41 102q0 45 17.5 85t42.5 77q35.5 63 100 129T480 856Zm0-252Z"/>
    </svg>
  {/if}
{/snippet}

<div class="min-h-screen relative bg-deep-sea pt-[57px]">
  <!-- Main Content -->
  <div
    bind:this={contentRef}
    class="relative z-10 w-full min-h-screen {isMobile && iframeShow ? 'pb-[150px]' : 'pb-[40px]'}"
  >
    <div class="py-[20px] px-[10px] md:px-[20px] max-w-[1400px] mx-auto">
      <!-- Page Header (H1 + Stats) -->
      <div class="glass-card p-[20px] mb-[20px] flex flex-col md:flex-row md:items-center md:justify-between gap-[12px]">
        <div>
          <h1 class="text-[24px] md:text-[30px] font-bold text-coral-sun tracking-wide">
            {t("song-list")}
          </h1>
          <p class="text-[13px] md:text-[14px] text-pearl-white/75 mt-[4px]">
            {t("songlist-page-desc")}
          </p>
        </div>
        <div class="flex items-center gap-[10px] shrink-0 flex-wrap">
          <span class="px-[12px] py-[6px] rounded-lg bg-white/10 border border-white/15 text-[13px] font-medium text-mint-green">
            {songlistState.hasActiveFilter
              ? `${songlistState.visibleGroupsCount} / ${songlistState.totalStreamsCount}`
              : songlistState.totalStreamsCount} {t("stats-streams-unit")}
          </span>
          <span class="px-[12px] py-[6px] rounded-lg bg-white/10 border border-white/15 text-[13px] font-medium text-coral-sun">
            {songlistState.hasActiveFilter
              ? `${songlistState.visibleSongsCount} / ${songlistState.totalSongsCount}`
              : songlistState.totalSongsCount} {t("stats-songs-unit")}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_30%] xl:grid-cols-[1fr_400px] gap-[20px]">
        <!-- Left Column -->
        <div class="space-y-[20px]">
          <!-- Search & Filters -->
          <div
            bind:clientHeight={filterPanelHeight}
            class="glass-card p-[16px] md:p-[20px] lg:sticky lg:top-[77px] z-30"
          >
            <div class="flex items-center justify-between gap-[10px] flex-wrap {filterExpanded ? 'mb-[15px]' : ''} transition-all">
              <div class="flex items-center gap-[10px] md:gap-[15px] flex-wrap">
                <button
                  type="button"
                  onclick={() => (filterExpanded = !filterExpanded)}
                  aria-expanded={filterExpanded}
                  class="flex items-center gap-[8px] text-[18px] md:text-[22px] font-bold text-mint-green hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{t("searchSong")}</span>
                  <svg
                    class="w-[20px] h-[20px] transition-transform duration-300 {filterExpanded ? 'rotate-180' : ''}"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                <!-- View Mode Toggle -->
                <div class="flex bg-white/5 rounded-lg p-[4px] border border-white/10">
                  <button
                    type="button"
                    onclick={() => (songlistState.viewMode = "stream")}
                    class="px-[12px] py-[4px] rounded-md text-sm font-medium transition-colors cursor-pointer {songlistState.viewMode === 'stream' ? 'bg-mint-green text-deep-sea' : 'text-pearl-white/70 hover:text-pearl-white'}"
                  >
                    {t("viewModeStream")}
                  </button>
                  <button
                    type="button"
                    onclick={() => (songlistState.viewMode = "song")}
                    class="px-[12px] py-[4px] rounded-md text-sm font-medium transition-colors cursor-pointer {songlistState.viewMode === 'song' ? 'bg-mint-green text-deep-sea' : 'text-pearl-white/70 hover:text-pearl-white'}"
                  >
                    {t("viewModeSong")}
                  </button>
                </div>
              </div>

              <div class="flex items-center gap-[8px]">
                {#if songlistState.hasActiveFilter}
                  <button
                    type="button"
                    onclick={() => songlistState.clearAllFilters()}
                    class="px-[10px] py-[6px] rounded-lg text-xs font-medium bg-coral-sun/15 border border-coral-sun/40 text-coral-sun hover:bg-coral-sun hover:text-deep-sea transition-colors cursor-pointer"
                  >
                    {t("clear-filters")}
                  </button>
                {/if}
                <button
                  type="button"
                  onclick={() => songlistState.toggleShowFavorites()}
                  aria-pressed={songlistState.showOnlyFavorites}
                  class="flex items-center gap-[8px] px-[12px] py-[6px] rounded-lg border transition-colors cursor-pointer {songlistState.showOnlyFavorites
                    ? 'bg-mint-green/20 border-mint-green text-mint-green'
                    : 'bg-white/5 border-transparent text-pearl-white hover:bg-white/10'}"
                >
                  {@render heartIcon(songlistState.showOnlyFavorites)}
                  <span class="text-sm font-medium">
                    <span class="hidden md:inline">{t("myFavorites")} </span>
                    <span>({songlistState.favorites.length})</span>
                  </span>
                </button>
              </div>
            </div>

            {#if filterExpanded}
              <div class="flex flex-col gap-[12px]" transition:slide={{ duration: 300 }}>
                <!-- Search Inputs -->
                <div class="flex flex-col md:flex-row gap-[10px]">
                  <div class="flex-1 flex bg-white/10 rounded-lg overflow-hidden border border-mint-green/30 focus-within:border-mint-green transition-colors items-center">
                    <span class="pl-[12px] text-pearl-white/50 shrink-0" aria-hidden="true">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </span>
                    <div class="flex-1 relative flex items-center">
                      <input
                        type="search"
                        bind:value={songlistState.searchWord}
                        class="w-full bg-transparent text-pearl-white pl-[10px] pr-[36px] py-[10px] outline-none placeholder-pearl-white/40"
                        placeholder={t("searchSongName")}
                        aria-label={t("searchSongName")}
                      />
                      {#if songlistState.searchWord}
                        <button
                          type="button"
                          onclick={() => (songlistState.searchWord = "")}
                          class="absolute right-[8px] text-pearl-white/60 hover:text-mint-green transition-colors w-[22px] h-[22px] flex items-center justify-center bg-black/20 rounded-full text-[10px] cursor-pointer"
                          aria-label={t("clear-filters")}
                        >
                          ✕
                        </button>
                      {/if}
                    </div>
                  </div>

                  <div class="flex-1 flex bg-white/10 rounded-lg overflow-hidden border border-mint-green/30 focus-within:border-mint-green transition-colors items-center">
                    <span class="pl-[12px] text-pearl-white/50 shrink-0" aria-hidden="true">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </span>
                    <div class="flex-1 relative flex items-center">
                      <input
                        type="search"
                        bind:value={songlistState.searchSingerInput}
                        class="w-full bg-transparent text-pearl-white pl-[10px] pr-[36px] py-[10px] outline-none placeholder-pearl-white/40"
                        placeholder={t("searchSinger")}
                        aria-label={t("searchSinger")}
                      />
                      {#if songlistState.searchSingerInput}
                        <button
                          type="button"
                          onclick={() => (songlistState.searchSingerInput = "")}
                          class="absolute right-[8px] text-pearl-white/60 hover:text-mint-green transition-colors w-[22px] h-[22px] flex items-center justify-center bg-black/20 rounded-full text-[10px] cursor-pointer"
                          aria-label={t("clear-filters")}
                        >
                          ✕
                        </button>
                      {/if}
                    </div>
                  </div>
                </div>

                <!-- Selected Exact Date Chip (when navigated via ?date=) -->
                {#if songlistState.selectedDate}
                  <div class="flex items-center gap-[8px] flex-wrap">
                    <span class="inline-flex items-center gap-[6px] px-[10px] py-[4px] rounded-lg text-xs font-medium bg-mint-green/20 border border-mint-green text-mint-green">
                      <span>📅 {songlistState.selectedDate}</span>
                      <button
                        type="button"
                        onclick={() => songlistState.clearSelectedDate()}
                        class="hover:text-white cursor-pointer"
                        aria-label={t("clear-filters")}
                      >
                        ✕
                      </button>
                    </span>
                  </div>
                {/if}

                <!-- Date Filter Tabs -->
                <div class="flex flex-col gap-[10px] p-[12px] bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-lg">
                  <div class="flex flex-wrap gap-[8px]">
                    {#each songlistState.availableYears as year}
                      <button
                        type="button"
                        onclick={() => {
                          songlistState.selectedYear = year;
                        }}
                        class="px-[12px] py-[6px] rounded-lg text-xs font-medium border transition-all active:scale-95 cursor-pointer {songlistState.selectedYear === year
                          ? 'bg-mint-green border-transparent text-deep-sea shadow-md shadow-mint-green/20'
                          : 'bg-white/5 border-white/10 text-pearl-white/80 hover:bg-white/10 hover:text-pearl-white'}"
                      >
                        {year === "" ? t("selectAll") : `${year}${t("year-unit")}`}
                      </button>
                    {/each}
                  </div>

                  {#if songlistState.selectedYear !== ""}
                    <div class="h-[1px] bg-white/10 my-[2px]" transition:slide={{ duration: 200 }}></div>
                    <div class="flex flex-wrap gap-[8px]" transition:slide={{ duration: 200 }}>
                      {#each songlistState.availableMonths as month}
                        <button
                          type="button"
                          onclick={() => {
                            songlistState.selectedMonth = month;
                          }}
                          class="px-[12px] py-[6px] rounded-lg text-xs font-medium border transition-all active:scale-95 cursor-pointer {songlistState.selectedMonth === month
                            ? 'bg-curacao border-transparent text-white shadow-md shadow-curacao/20'
                            : 'bg-white/5 border-white/10 text-pearl-white/80 hover:bg-white/10 hover:text-pearl-white'}"
                        >
                          {month === "" ? t("selectAll") : `${parseInt(month, 10)}${t("month-unit")}`}
                        </button>
                      {/each}
                    </div>
                  {/if}
                </div>

                <!-- Stream View Controls OR Song View Sort -->
                {#if songlistState.viewMode === "stream"}
                  <div class="flex items-center justify-end gap-[8px]">
                    <button
                      type="button"
                      onclick={() => songlistState.expandAllStreams()}
                      class="px-[10px] py-[5px] rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-pearl-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                    >
                      {t("expand-all")}
                    </button>
                    <button
                      type="button"
                      onclick={() => songlistState.collapseAllStreams()}
                      class="px-[10px] py-[5px] rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-pearl-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                    >
                      {t("collapse-all")}
                    </button>
                  </div>
                {:else}
                  <div class="flex flex-col gap-[10px] p-[12px] bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-lg" transition:slide={{ duration: 200 }}>
                    <div class="flex flex-wrap gap-[8px]">
                      <button
                        type="button"
                        onclick={() => (songlistState.songSortBy = "count")}
                        class="px-[12px] py-[6px] rounded-lg text-xs font-medium border transition-all active:scale-95 cursor-pointer {songlistState.songSortBy === 'count'
                          ? 'bg-curacao border-transparent text-white shadow-md shadow-curacao/20'
                          : 'bg-white/5 border-white/10 text-pearl-white/80 hover:bg-white/10 hover:text-pearl-white'}"
                      >
                        {t("sortByCount")}
                      </button>
                      <button
                        type="button"
                        onclick={() => (songlistState.songSortBy = "name")}
                        class="px-[12px] py-[6px] rounded-lg text-xs font-medium border transition-all active:scale-95 cursor-pointer {songlistState.songSortBy === 'name'
                          ? 'bg-curacao border-transparent text-white shadow-md shadow-curacao/20'
                          : 'bg-white/5 border-white/10 text-pearl-white/80 hover:bg-white/10 hover:text-pearl-white'}"
                      >
                        {t("sortByName")}
                      </button>

                      <div class="w-[1px] h-[24px] bg-white/10 my-auto mx-[4px]"></div>

                      <button
                        type="button"
                        onclick={() => (songlistState.songSortReverse = !songlistState.songSortReverse)}
                        class="px-[8px] py-[6px] rounded-lg text-xs font-medium border transition-all active:scale-95 bg-white/5 border-white/10 text-pearl-white/80 hover:bg-white/10 hover:text-pearl-white flex items-center justify-center cursor-pointer"
                        title={t("reverseSort")}
                        aria-label={t("reverseSort")}
                      >
                        {#if songlistState.songSortReverse}
                          <svg xmlns="http://www.w3.org/2000/svg" height="18" viewBox="0 0 24 24" width="18" fill="currentColor" aria-hidden="true">
                            <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>
                          </svg>
                        {:else}
                          <svg xmlns="http://www.w3.org/2000/svg" height="18" viewBox="0 0 24 24" width="18" fill="currentColor" aria-hidden="true">
                            <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/>
                          </svg>
                        {/if}
                      </button>
                    </div>
                  </div>
                {/if}
              </div>
            {/if}
          </div>

          <!-- Song List -->
          <div class="space-y-[15px]">
            {#if songlistState.viewMode === "stream"}
              {#each songlistState.showSongArray as list (list.date + "_" + list.streamName)}
                {#if list.showDate}
                  <div class="glass-card">
                    <!-- Stream Header -->
                    <button
                      type="button"
                      class="w-full text-left p-[15px] md:p-[20px] flex items-center justify-between cursor-pointer bg-deep-sea hover:brightness-125 transition lg:sticky z-20 border-b border-white/10 rounded-2xl"
                      style="top: {77 + filterPanelHeight}px;"
                      onclick={() => songlistState.toggleStreamCollapse(list)}
                      aria-expanded={songlistState.isStreamExpanded(list)}
                    >
                      <div class="min-w-0 pr-[10px]">
                        <div class="flex items-center gap-[10px] mb-[5px]">
                          <span class="px-[8px] py-[2px] rounded text-[12px] bg-curacao/50 border border-curacao text-pearl-white">
                            {list.date}
                          </span>
                          <span class="text-[12px] opacity-70">
                            {list.songList ? list.songList.filter((s) => s.showDate).length : 0} {t("songs-count-suffix")}
                          </span>
                        </div>
                        <h2 class="text-[16px] md:text-[18px] font-bold text-pearl-white line-clamp-1">
                          {list.streamName}
                        </h2>
                      </div>
                      <div
                        class="w-[30px] h-[30px] shrink-0 flex items-center justify-center transition-transform duration-300 {songlistState.isStreamExpanded(list) ? '-rotate-180' : ''}"
                        aria-hidden="true"
                      >
                        <span class="text-[20px]">▼</span>
                      </div>
                    </button>

                    <!-- Body -->
                    {#if songlistState.isStreamExpanded(list)}
                      <div transition:slide={{ duration: 300 }} class="overflow-hidden">
                        <ul class="border-t border-white/10">
                          {#each list.songList as song, i}
                            {#if song.showDate}
                              <li
                                class="border-b border-white/5 last:border-0 hover:bg-mint-green/10 transition-colors flex items-center justify-between gap-[6px] pr-[12px] {currentPlayingUrl === song.songLink ? 'bg-mint-green/20' : ''}"
                              >
                                <button
                                  type="button"
                                  class="flex-1 flex items-center gap-[10px] p-[12px_16px] md:p-[12px_20px] text-left cursor-pointer group min-w-0"
                                  onclick={() => changeYoutube(song.songLink, song, list)}
                                >
                                  <span class="text-pearl-white/40 font-mono text-sm w-[30px] text-center shrink-0">
                                    {i + 1}
                                  </span>
                                  <div class="flex-1 min-w-0">
                                    <p class="text-[15px] font-medium text-pearl-white group-hover:text-mint-green transition-colors truncate">
                                      {song.songName}
                                    </p>
                                    {#if song.singer}
                                      <p class="text-[13px] text-pearl-white/60 truncate">
                                        {song.singer}
                                      </p>
                                    {/if}
                                  </div>
                                  <span
                                    class="text-mint-green shrink-0 transition-opacity {currentPlayingUrl === song.songLink ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}"
                                    aria-hidden="true"
                                  >▶</span>
                                </button>

                                <button
                                  type="button"
                                  onclick={() => songlistState.toggleFavorite(song.songLink)}
                                  class="p-[8px] rounded-full hover:bg-white/10 transition-colors text-mint-green shrink-0 cursor-pointer"
                                  title={t("toggle-favorite")}
                                  aria-label={`${t("toggle-favorite")}: ${song.songName}`}
                                  aria-pressed={songlistState.favorites.includes(song.songLink)}
                                >
                                  {@render heartIcon(songlistState.favorites.includes(song.songLink))}
                                </button>
                              </li>
                            {/if}
                          {/each}
                        </ul>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/each}
            {:else}
              {#each songlistState.groupedSongArray as group (group.songName)}
                <div class="glass-card">
                  <!-- Grouped Song Header -->
                  <div
                    class="flex items-center justify-between gap-[6px] pr-[12px] lg:sticky z-20 border-b border-transparent hover:bg-mint-green/10 transition rounded-2xl {currentPlayingUrl === group.mostRecent.songLink ? 'bg-mint-green/20' : ''}"
                    style="top: {77 + filterPanelHeight}px;"
                  >
                    <button
                      type="button"
                      class="flex-1 text-left p-[12px_16px] md:p-[12px_20px] cursor-pointer group min-w-0"
                      onclick={() =>
                        changeYoutube(group.mostRecent.songLink, group.mostRecent.song, {
                          date: group.mostRecent.date,
                        })}
                    >
                      <div class="flex items-center gap-[10px] mb-[2px] flex-wrap">
                        <p class="text-[16px] font-medium text-pearl-white group-hover:text-mint-green transition-colors">
                          {group.songName}
                        </p>
                        <span class="px-[8px] py-[2px] rounded text-[11px] bg-mint-green/20 border border-mint-green/50 text-mint-green font-medium">
                          {t("sungCountPrefix")}{group.count}{t("sungCountSuffix")}
                        </span>
                      </div>
                      {#if group.singer}
                        <p class="text-[13px] text-pearl-white/60">
                          {group.singer}
                        </p>
                      {/if}
                    </button>

                    <div class="flex items-center gap-[6px] shrink-0">
                      <button
                        type="button"
                        onclick={() => songlistState.toggleFavorite(group.mostRecent.songLink)}
                        class="p-[8px] rounded-full hover:bg-white/10 transition-colors text-mint-green cursor-pointer"
                        title={t("toggle-favorite")}
                        aria-label={`${t("toggle-favorite")}: ${group.songName}`}
                        aria-pressed={songlistState.favorites.includes(group.mostRecent.songLink)}
                      >
                        {@render heartIcon(songlistState.favorites.includes(group.mostRecent.songLink))}
                      </button>

                      <button
                        type="button"
                        onclick={() => songlistState.toggleSongExpanded(group.songName)}
                        class="w-[30px] h-[30px] flex items-center justify-center transition-transform duration-300 {songlistState.expandedSongs.includes(group.songName) ? '-rotate-180' : ''} hover:bg-white/10 rounded-full text-pearl-white cursor-pointer"
                        title={t("expand-stream-list")}
                        aria-label={`${t("expand-stream-list")}: ${group.songName}`}
                        aria-expanded={songlistState.expandedSongs.includes(group.songName)}
                      >
                        <span class="text-[16px]" aria-hidden="true">▼</span>
                      </button>
                    </div>
                  </div>

                  <!-- Body (Expanded Streams) -->
                  {#if songlistState.expandedSongs.includes(group.songName)}
                    <div transition:slide={{ duration: 300 }} class="overflow-hidden">
                      <ul class="border-t border-white/10 bg-black/20 rounded-b-2xl pb-[10px]">
                        {#each group.sungIn as sung}
                          <li class="border-b border-white/5 last:border-0 hover:bg-mint-green/10 transition-colors {currentPlayingUrl === sung.songLink ? 'bg-mint-green/20' : ''}">
                            <button
                              type="button"
                              class="w-full text-left p-[10px_20px] pl-[30px] md:pl-[40px] cursor-pointer flex items-center gap-[10px] group"
                              onclick={() =>
                                changeYoutube(sung.songLink, sung.song, { date: sung.date })}
                            >
                              <span class="text-[12px] {currentPlayingUrl === sung.songLink ? 'text-mint-green font-bold' : 'text-pearl-white/60'} w-[80px] shrink-0 font-mono">
                                {sung.date}
                              </span>
                              <span class="text-[14px] line-clamp-1 flex-1 {currentPlayingUrl === sung.songLink ? 'text-mint-green font-bold' : 'text-pearl-white/80'}">
                                {sung.streamName}
                              </span>
                              <span
                                class="text-mint-green transition-opacity {currentPlayingUrl === sung.songLink ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}"
                                aria-hidden="true"
                              >▶</span>
                            </button>
                          </li>
                        {/each}
                      </ul>
                    </div>
                  {/if}
                </div>
              {/each}
            {/if}

            {#if (songlistState.viewMode === "stream" && songlistState.visibleGroupsCount === 0) || (songlistState.viewMode === "song" && songlistState.groupedSongArray.length === 0)}
              <div class="glass-card p-[40px] text-center flex flex-col items-center justify-center space-y-[15px] animate-fadeIn">
                <span class="text-[50px] opacity-70" aria-hidden="true">🐧❓</span>
                {#if songlistState.showOnlyFavorites && !songlistState.searchWord && !songlistState.searchSingerInput && !songlistState.selectedYear}
                  <h2 class="text-[18px] font-bold text-mint-green">
                    {t("emptyFavTitle")}
                  </h2>
                  <p class="text-[14px] text-pearl-white/60 max-w-[400px]">
                    {t("emptyFavDesc")}
                  </p>
                {:else}
                  <h2 class="text-[18px] font-bold text-mint-green">
                    {t("emptySearchTitle")}
                  </h2>
                  <p class="text-[14px] text-pearl-white/60">
                    {t("emptySearchDesc")}
                  </p>
                  <button
                    type="button"
                    onclick={() => songlistState.clearAllFilters()}
                    class="px-[15px] py-[8px] bg-white/10 hover:bg-mint-green hover:text-deep-sea rounded-lg border border-mint-green/30 hover:border-transparent text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t("resetSearch")}
                  </button>
                {/if}
              </div>
            {/if}
          </div>
        </div>

        <!-- Right Column: Desktop Player -->
        <YoutubePlayer {isMobile} {currentSong} isOpen={iframeShow} onClose={handlePlayerClose} {messages} />
      </div>
    </div>
  </div>

  <!-- Background Waves Bottom -->
  <div class="fixed bottom-0 left-0 w-full z-0 pointer-events-none opacity-20" aria-hidden="true">
    <svg
      class="w-full h-[100px] md:h-[200px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 24 150 28"
      preserveAspectRatio="none"
    >
      <defs>
        <path
          id="gentle-wave-sl"
          d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
        />
      </defs>
      <g class="parallax">
        <use bind:this={wave1} href="#gentle-wave-sl" x="48" y="0" fill="rgba(255, 255, 255, 0.1)" />
        <use bind:this={wave2} href="#gentle-wave-sl" x="48" y="3" fill="rgba(255, 255, 255, 0.05)" />
      </g>
    </svg>
  </div>
</div>

<style lang="postcss">
  @reference "../../assets/css/main.css";
  .glass-card {
    @apply bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl hover:bg-white/10 transition-colors duration-500;
  }
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out forwards;
  }
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
