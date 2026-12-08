import { untrack } from "svelte";
import dayjs from "dayjs";

const normalizeDateParam = (raw) => {
  if (!raw) return "";
  const cleaned = raw.trim().replace(/-/g, "/");
  const parsed = dayjs(cleaned);
  return parsed.isValid() ? parsed.format("YYYY/MM/DD") : "";
};

const normalizeSongLink = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    url.searchParams.delete("pp");
    url.searchParams.delete("si");
    return url.toString();
  } catch {
    return trimmed
      .replace(/([?&])(pp|si)=[^&]*(&|$)/g, (_, sep, _k, tail) =>
        tail === "&" ? sep : "",
      )
      .replace(/[?&]$/, "");
  }
};

export function useSonglist(songListArray) {
  const getStreamKey = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;
    return `${item.date}_${item.streamName}`;
  };

  // Pre-process song list
  const songListAll = songListArray.map((v) => ({
    ...v,
    showDate: true,
    songList: (v.songList || []).map((s) => ({ ...s, showDate: true })),
  }));

  const totalStreamsCount = songListAll.length;
  const totalSongsCount = songListAll.reduce(
    (sum, group) => sum + group.songList.length,
    0,
  );

  let searchWord = $state("");
  let searchSingerInput = $state("");
  let selectedYear = $state("");
  let selectedMonth = $state("");
  let selectedDate = $state("");
  let viewMode = $state("stream"); // 'stream' or 'song'
  let songSortBy = $state("count"); // 'count' or 'name'
  let songSortReverse = $state(false);
  let showOnlyFavorites = $state(false);
  let favorites = $state([]);
  let expandedSongs = $state([]);
  let expandedStreams = $state(songListAll.map(getStreamKey));

  let debouncedSearchWord = $state("");
  let debouncedSearchSingerInput = $state("");

  // Sync URL query params and localStorage post-hydration to prevent SSR/client hydration mismatches
  let browserStateLoaded = false;
  $effect(() => {
    if (browserStateLoaded || typeof window === "undefined") return;
    browserStateLoaded = true;

    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q");
    if (qParam) {
      searchWord = qParam;
      debouncedSearchWord = qParam;
    }
    const dateParam = normalizeDateParam(params.get("date"));
    if (dateParam) {
      selectedDate = dateParam;
      selectedYear = dateParam.slice(0, 4);
      selectedMonth = dateParam.slice(5, 7);
    }

    const savedFavs = localStorage.getItem("curva_fav_songs");
    if (savedFavs) {
      try {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) {
          const normalized = Array.from(
            new Set(parsed.map(normalizeSongLink).filter(Boolean)),
          );
          favorites = normalized;
          if (
            normalized.length !== parsed.length ||
            normalized.some((item, idx) => item !== parsed[idx])
          ) {
            localStorage.setItem("curva_fav_songs", JSON.stringify(normalized));
          }
        } else {
          favorites = [];
        }
      } catch (e) {
        console.error("Failed to parse favorites", e);
        favorites = [];
      }
    }
  });

  $effect(() => {
    const word = searchWord;
    const singer = searchSingerInput;
    const handler = setTimeout(() => {
      debouncedSearchWord = word;
      debouncedSearchSingerInput = singer;
    }, 250);
    return () => clearTimeout(handler);
  });

  const availableYears = $derived.by(() => {
    const years = new Set();
    songListArray.forEach((v) => {
      years.add(dayjs(v.date).format("YYYY"));
    });
    return ["", ...Array.from(years).sort((a, b) => b.localeCompare(a))];
  });

  const availableMonths = $derived.by(() => {
    if (!selectedYear) return [""];
    const months = new Set();
    songListArray.forEach((v) => {
      const d = dayjs(v.date);
      if (d.format("YYYY") === selectedYear) {
        months.add(d.format("MM"));
      }
    });
    return ["", ...Array.from(months).sort((a, b) => a.localeCompare(b))];
  });

  const isFavorite = (songLink) => {
    const normalizedLink = normalizeSongLink(songLink);
    return normalizedLink ? favorites.includes(normalizedLink) : false;
  };

  const showSongArray = $derived.by(() => {
    const wordTerm = debouncedSearchWord.trim().toLowerCase();
    const singerTerm = debouncedSearchSingerInput.trim().toLowerCase();
    const datePrefix = selectedYear
      ? selectedMonth
        ? `${selectedYear}/${selectedMonth}`
        : selectedYear
      : "";

    return songListAll.map((group) => {
      const formattedDate = dayjs(group.date).format("YYYY/MM/DD");
      const dateMatch = selectedDate
        ? formattedDate === selectedDate
        : !datePrefix || formattedDate.startsWith(datePrefix);

      if (!dateMatch) {
        return {
          ...group,
          showDate: false,
          songList: group.songList.map((s) => ({ ...s, showDate: false })),
        };
      }

      const filteredSongs = group.songList.map((song) => {
        const favMatch = !showOnlyFavorites || isFavorite(song.songLink);
        const wordMatch =
          !wordTerm ||
          (song.songName && song.songName.toLowerCase().includes(wordTerm));
        const singerMatch =
          !singerTerm ||
          (song.singer && song.singer.toLowerCase().includes(singerTerm));

        return {
          ...song,
          showDate: Boolean(favMatch && wordMatch && singerMatch),
        };
      });

      return {
        ...group,
        showDate: filteredSongs.some((s) => s.showDate),
        songList: filteredSongs,
      };
    });
  });

  const visibleGroupsCount = $derived(
    showSongArray.filter((g) => g.showDate).length,
  );

  const visibleSongsCount = $derived(
    showSongArray.reduce(
      (sum, g) =>
        g.showDate ? sum + g.songList.filter((s) => s.showDate).length : sum,
      0,
    ),
  );

  // Sync expanded streams automatically only when filter criteria actually change
  let lastFilterKey = "|||||false";
  $effect(() => {
    const filterKey = [
      debouncedSearchWord.trim(),
      debouncedSearchSingerInput.trim(),
      selectedYear,
      selectedMonth,
      selectedDate,
      showOnlyFavorites,
    ].join("|");

    if (filterKey === lastFilterKey) return;
    lastFilterKey = filterKey;

    expandedStreams = untrack(() =>
      showSongArray.filter((g) => g.showDate).map(getStreamKey),
    );
  });

  const groupedSongArray = $derived.by(() => {
    const map = new Map();

    showSongArray.forEach((group) => {
      if (!group.showDate) return;
      group.songList.forEach((song) => {
        if (!song.showDate) return;

        const songName = song.songName;
        if (!map.has(songName)) {
          map.set(songName, {
            songName,
            singer: song.singer,
            count: 0,
            mostRecent: {
              songLink: song.songLink,
              date: group.date,
              streamName: group.streamName,
              song,
            },
            sungIn: [],
          });
        }

        const entry = map.get(songName);
        entry.count += 1;
        entry.sungIn.push({
          streamName: group.streamName,
          date: group.date,
          songLink: song.songLink,
          song,
        });

        const currentGroupDate = dayjs(group.date);
        const mostRecentDate = dayjs(entry.mostRecent.date);
        if (currentGroupDate.isAfter(mostRecentDate)) {
          entry.mostRecent = {
            songLink: song.songLink,
            date: group.date,
            streamName: group.streamName,
            song,
          };
          entry.singer = song.singer;
        }
      });
    });

    const result = Array.from(map.values());

    if (songSortBy === "count") {
      result.sort((a, b) =>
        songSortReverse ? a.count - b.count : b.count - a.count,
      );
    } else if (songSortBy === "name") {
      result.sort((a, b) =>
        songSortReverse
          ? b.songName.localeCompare(a.songName, "ja-JP")
          : a.songName.localeCompare(b.songName, "ja-JP"),
      );
    }

    return result;
  });

  const isStreamExpanded = (item) => {
    const key = getStreamKey(item);
    return expandedStreams.includes(key);
  };

  const toggleStreamCollapse = (item) => {
    const key = getStreamKey(item);
    if (!key) return;
    if (expandedStreams.includes(key)) {
      expandedStreams = expandedStreams.filter((k) => k !== key);
    } else {
      expandedStreams = [...expandedStreams, key];
    }
  };

  const expandAllStreams = () => {
    expandedStreams = showSongArray
      .filter((g) => g.showDate)
      .map(getStreamKey);
  };

  const collapseAllStreams = () => {
    expandedStreams = [];
  };

  const toggleFavorite = (songLink) => {
    const normalizedLink = normalizeSongLink(songLink);
    if (!normalizedLink) return;
    if (favorites.includes(normalizedLink)) {
      favorites = favorites.filter((link) => link !== normalizedLink);
    } else {
      favorites = [...favorites, normalizedLink];
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("curva_fav_songs", JSON.stringify(favorites));
    }
  };

  const toggleSongExpanded = (songName) => {
    if (expandedSongs.includes(songName)) {
      expandedSongs = expandedSongs.filter((name) => name !== songName);
    } else {
      expandedSongs = [...expandedSongs, songName];
    }
  };

  const toggleShowFavorites = (forceState) => {
    if (typeof forceState === "boolean") {
      showOnlyFavorites = forceState;
    } else {
      showOnlyFavorites = !showOnlyFavorites;
    }
  };

  const clearDateParamFromUrl = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.has("date") || url.searchParams.has("q")) {
      url.searchParams.delete("date");
      url.searchParams.delete("q");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  };

  const clearAllFilters = () => {
    searchWord = "";
    searchSingerInput = "";
    debouncedSearchWord = "";
    debouncedSearchSingerInput = "";
    selectedYear = "";
    selectedMonth = "";
    selectedDate = "";
    showOnlyFavorites = false;
    clearDateParamFromUrl();
  };

  return {
    get searchWord() {
      return searchWord;
    },
    set searchWord(val) {
      searchWord = val;
    },

    get searchSingerInput() {
      return searchSingerInput;
    },
    set searchSingerInput(val) {
      searchSingerInput = val;
    },

    get selectedYear() {
      return selectedYear;
    },
    set selectedYear(val) {
      selectedYear = val;
      selectedMonth = "";
      selectedDate = "";
    },

    get selectedMonth() {
      return selectedMonth;
    },
    set selectedMonth(val) {
      selectedMonth = val;
      selectedDate = "";
    },

    get selectedDate() {
      return selectedDate;
    },
    clearSelectedDate() {
      selectedDate = "";
      clearDateParamFromUrl();
    },

    get showOnlyFavorites() {
      return showOnlyFavorites;
    },
    get favorites() {
      return favorites;
    },
    get hasActiveFilter() {
      return (
        searchWord.trim() !== "" ||
        searchSingerInput.trim() !== "" ||
        selectedYear !== "" ||
        selectedDate !== "" ||
        showOnlyFavorites
      );
    },
    get hasNonFavoriteFilter() {
      return (
        debouncedSearchWord.trim() !== "" ||
        debouncedSearchSingerInput.trim() !== "" ||
        selectedYear !== "" ||
        selectedDate !== ""
      );
    },

    get availableYears() {
      return availableYears;
    },
    get availableMonths() {
      return availableMonths;
    },
    get showSongArray() {
      return showSongArray;
    },
    get visibleGroupsCount() {
      return visibleGroupsCount;
    },
    get visibleSongsCount() {
      return visibleSongsCount;
    },
    get totalStreamsCount() {
      return totalStreamsCount;
    },
    get totalSongsCount() {
      return totalSongsCount;
    },

    get viewMode() {
      return viewMode;
    },
    set viewMode(val) {
      viewMode = val;
    },
    get songSortBy() {
      return songSortBy;
    },
    set songSortBy(val) {
      songSortBy = val;
    },
    get songSortReverse() {
      return songSortReverse;
    },
    set songSortReverse(val) {
      songSortReverse = val;
    },
    get groupedSongArray() {
      return groupedSongArray;
    },
    get expandedSongs() {
      return expandedSongs;
    },
    get expandedStreams() {
      return expandedStreams;
    },

    isFavorite,
    isStreamExpanded,
    toggleStreamCollapse,
    expandAllStreams,
    collapseAllStreams,
    toggleFavorite,
    toggleSongExpanded,
    toggleShowFavorites,
    clearAllFilters,
  };
}
