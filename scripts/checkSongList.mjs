import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_LIST_PATH = path.resolve(__dirname, "../src/content/songs/list.json");

// 常見繁簡／日文新舊字體映射表，避免異體字導致同歌名或同歌手拆分
const VARIANT_CHAR_MAP = {
  晚: "晩",
  國: "国",
  氣: "気",
  廣: "広",
  樂: "楽",
  櫻: "桜",
  會: "会",
  學: "学",
  體: "体",
  點: "点",
  變: "変",
  戀: "恋",
  惡: "悪",
  殘: "残",
  淺: "浅",
  獨: "独",
  發: "発",
  繪: "絵",
  總: "総",
  聽: "聴",
  聲: "声",
  舊: "旧",
  藝: "芸",
  覺: "覚",
  轉: "転",
  邊: "辺",
  鐵: "鉄",
  關: "関",
  雙: "双",
  雜: "雑",
  龍: "竜",
};

const PUNCT_AND_SPACE_RE =
  /[\s\u3000・･·\-‐‑‒–—―~〜～!！?？♪♫★☆♡♥'"`´’‘()（）\[\]【】「」『』.,。、:：/／*＊&＆+＋]/g;

/**
 * 將字串做 NFKC 正規化、異體字統整與標點空白移除，用於比對潛在重複寫法
 */
export function normalizeForCompare(input) {
  if (!input) return "";
  const nfkc = input.normalize("NFKC");
  let mapped = "";
  for (const ch of nfkc) {
    mapped += VARIANT_CHAR_MAP[ch] ?? ch;
  }
  return mapped.toLowerCase().replace(PUNCT_AND_SPACE_RE, "");
}

/**
 * 檢查日期字串是否符合 YYYY/MM/DD 且為合法公曆日期
 */
function isValidDateString(dateStr) {
  const m = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(dateStr);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * 檢查字串是否有前後空白、連續半形空白、Tab、換行或全形空白
 */
function hasWhitespaceDefect(str) {
  return (
    str !== str.trim() ||
    str.includes("  ") ||
    str.includes("\t") ||
    str.includes("\n") ||
    str.includes("\r") ||
    str.includes("\u3000")
  );
}

/**
 * 拆解歌手字串的主名稱、括號前綴與是否帶有 feat.
 */
function analyzeSingerParts(singer) {
  const featMatch = /^(.*?)\s+feat\.\s+(.+)$/.exec(singer);
  const beforeFeat = featMatch ? featMatch[1] : singer;
  const hasFeat = Boolean(featMatch);
  const baseName = beforeFeat.replace(/\s*\([^)]*\)/g, "").trim();
  return {
    baseKey: normalizeForCompare(baseName),
    baseName,
    beforeFeat,
    hasFeat,
  };
}

/**
 * 檢查指定 JSON 資料陣列，回傳錯誤訊息列表與統計摘要
 */
export function validateSongList(data) {
  const errors = [];

  if (!Array.isArray(data) || data.length === 0) {
    return {
      errors: ["根節點必須為非空陣列"],
      stats: { streamCount: 0, songCount: 0, uniqueSongs: 0, uniqueSingers: 0 },
    };
  }

  let totalSongs = 0;
  let prevDate = null;
  const streamKeyMap = new Map();
  const linkOccurrences = new Map();

  // 用於跨場比對
  const songNameToSingers = new Map(); // songName -> Map(singer, locations[])
  const normSongToVariants = new Map(); // normSong -> Map(songName, locations[])
  const normSingerToVariants = new Map(); // normSinger -> Map(singer, locations[])
  const singerBaseGroups = new Map(); // baseKey -> { beforeFeatSet: Set, featStates: Set, examples: Map }

  data.forEach((stream, si) => {
    const streamLabel = `場次[${si}]`;
    if (!stream || typeof stream !== "object") {
      errors.push(`${streamLabel}: 場次項目必須為物件`);
      return;
    }

    const { date, streamName, songList } = stream;

    // 場次日期檢查
    if (typeof date !== "string" || !date.trim()) {
      errors.push(`${streamLabel}: 缺少 date`);
    } else {
      if (hasWhitespaceDefect(date)) {
        errors.push(`${streamLabel}(${date}): date 含異常空白或換行`);
      }
      if (!isValidDateString(date)) {
        errors.push(`${streamLabel}(${date}): date 格式必須為合法的 YYYY/MM/DD`);
      } else {
        if (prevDate && date > prevDate) {
          errors.push(`${streamLabel}(${date}): 場次日期未維持由新到舊排序（前一場為 ${prevDate}）`);
        }
        prevDate = date;
      }
    }

    // 場次名稱檢查
    if (typeof streamName !== "string" || !streamName.trim()) {
      errors.push(`${streamLabel}(${date || "?"}): 缺少 streamName`);
    } else if (hasWhitespaceDefect(streamName)) {
      errors.push(`${streamLabel}(${date || "?"}): streamName 含異常空白或換行`);
    }

    // 重複場次鍵檢查
    if (typeof date === "string" && typeof streamName === "string") {
      const sk = `${date}_${streamName}`;
      if (streamKeyMap.has(sk)) {
        errors.push(`${streamLabel}(${date}): 與場次[${streamKeyMap.get(sk)}] 重複相同的 date + streamName`);
      } else {
        streamKeyMap.set(sk, si);
      }
    }

    // 歌單陣列檢查
    if (!Array.isArray(songList) || songList.length === 0) {
      errors.push(`${streamLabel}(${date || "?"}): songList 不可為空`);
      return;
    }

    const seenInStream = new Set();
    const lastSecByVideoId = new Map();

    songList.forEach((song, ji) => {
      totalSongs += 1;
      const loc = `${streamLabel}(${date || "?"}) 歌曲[${ji}]`;

      if (!song || typeof song !== "object") {
        errors.push(`${loc}: 歌曲項目必須為物件`);
        return;
      }

      const { songName, singer, songTime, songLink } = song;

      // 必要欄位與空白檢查
      const stringFields = [
        ["songName", songName],
        ["singer", singer],
        ["songTime", songTime],
        ["songLink", songLink],
      ];
      for (const [field, val] of stringFields) {
        if (typeof val !== "string" || !val.trim()) {
          errors.push(`${loc}: 缺少或空白的 ${field}`);
        } else if (hasWhitespaceDefect(val)) {
          errors.push(`${loc} 「${songName || "?"}」: ${field} 含異常空白或換行 (${JSON.stringify(val)})`);
        }
      }

      if (typeof songName === "string" && songName.includes("／")) {
        errors.push(`${loc} 「${songName}」: songName 含全形斜線「／」，疑似未拆分歌手`);
      }

      // 時間格式檢查
      let timeSeconds = null;
      if (typeof songTime === "string" && songTime.trim()) {
        const tm = /^(\d{2}):(\d{2}):(\d{2})$/.exec(songTime);
        if (!tm) {
          errors.push(`${loc} 「${songName || "?"}」: songTime (${songTime}) 必須為 HH:MM:SS 格式`);
        } else {
          const hh = Number(tm[1]);
          const mm = Number(tm[2]);
          const ss = Number(tm[3]);
          if (mm >= 60 || ss >= 60) {
            errors.push(`${loc} 「${songName || "?"}」: songTime (${songTime}) 分或秒不可 >= 60`);
          } else {
            timeSeconds = hh * 3600 + mm * 60 + ss;
          }
        }
      }

      // 連結與時間同步檢查
      if (typeof songLink === "string" && songLink.trim()) {
        if (!linkOccurrences.has(songLink)) {
          linkOccurrences.set(songLink, []);
        }
        linkOccurrences.get(songLink).push(`${loc} 「${songName || "?"}」`);

        let parsedUrl = null;
        try {
          parsedUrl = new URL(songLink);
        } catch {
          errors.push(`${loc} 「${songName || "?"}」: songLink 非有效 URL (${songLink})`);
        }

        if (parsedUrl) {
          const isValidHost =
            parsedUrl.hostname === "www.youtube.com" || parsedUrl.hostname === "youtube.com";
          if (!isValidHost || parsedUrl.pathname !== "/watch") {
            errors.push(`${loc} 「${songName || "?"}」: songLink 必須為 youtube.com/watch URL (${songLink})`);
          }

          const videoId = parsedUrl.searchParams.get("v");
          if (!videoId) {
            errors.push(`${loc} 「${songName || "?"}」: songLink 缺少 v 參數 (${songLink})`);
          }

          if (parsedUrl.searchParams.has("pp")) {
            errors.push(`${loc} 「${songName || "?"}」: songLink 含追蹤參數 pp (${songLink})`);
          }
          if (parsedUrl.searchParams.has("si")) {
            errors.push(`${loc} 「${songName || "?"}」: songLink 含追蹤參數 si (${songLink})`);
          }

          const tParam = parsedUrl.searchParams.get("t");
          let linkSeconds = null;
          if (tParam !== null) {
            const lm = /^(\d+)s?$/.exec(tParam);
            if (!lm) {
              errors.push(`${loc} 「${songName || "?"}」: songLink 的 t 參數格式異常 (${tParam})`);
            } else {
              linkSeconds = Number(lm[1]);
            }
          }

          if (timeSeconds !== null) {
            if (linkSeconds === null) {
              if (timeSeconds !== 0) {
                errors.push(`${loc} 「${songName || "?"}」: songTime 為 ${songTime}，但 songLink 缺少 t 參數`);
              }
            } else if (timeSeconds !== linkSeconds) {
              errors.push(
                `${loc} 「${songName || "?"}」: songTime (${songTime} = ${timeSeconds}s) 與 songLink 的 t=${tParam} (${linkSeconds}s) 不符`,
              );
            }
          }

          // 同影片內時間遞增檢查
          if (videoId && timeSeconds !== null) {
            const prevSec = lastSecByVideoId.get(videoId);
            if (prevSec !== undefined && timeSeconds < prevSec) {
              errors.push(
                `${loc} 「${songName || "?"}」: 同影片 (${videoId}) 時間軸倒退（${timeSeconds}s < 前一首 ${prevSec}s）`,
              );
            }
            lastSecByVideoId.set(videoId, timeSeconds);
          }
        }
      }

      // 同場重複歌曲檢查
      if (typeof songName === "string" && typeof singer === "string") {
        const pairKey = `${songName}\0${singer}`;
        if (seenInStream.has(pairKey)) {
          errors.push(`${loc}: 同一場內重複出現 「${songName}」 / 「${singer}」`);
        }
        seenInStream.add(pairKey);
      }

      // 歌名跨場紀錄（完全相同 & 正規化異體字）
      if (typeof songName === "string" && songName.trim()) {
        if (!songNameToSingers.has(songName)) {
          songNameToSingers.set(songName, new Map());
        }
        const singerVal = typeof singer === "string" ? singer : "<MISSING>";
        const sMap = songNameToSingers.get(songName);
        if (!sMap.has(singerVal)) sMap.set(singerVal, []);
        sMap.get(singerVal).push(loc);

        const normSong = normalizeForCompare(songName);
        if (normSong) {
          if (!normSongToVariants.has(normSong)) {
            normSongToVariants.set(normSong, new Map());
          }
          const vMap = normSongToVariants.get(normSong);
          if (!vMap.has(songName)) vMap.set(songName, []);
          vMap.get(songName).push(loc);
        }
      }

      // 歌手命名規範與跨場紀錄
      if (typeof singer === "string" && singer.trim()) {
        if (/[（）]/.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 不可使用全形括號 (${singer})`);
        }
        if (/CV\s*：/i.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 不可使用全形冒號「CV：」 (${singer})`);
        }
        if (/\bcv\./.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 的 cv. 必須大寫為 CV. (${singer})`);
        }
        if (/\b(?:VO|vo)\./.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 不可使用 VO./vo.，應寫為 Vo. (${singer})`);
        }
        if (/\S\(/.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 左括號「(」前須有一個半形空白 (${singer})`);
        }
        if (/,(?!\s)/.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 半形逗號「,」後須有一個半形空白 (${singer})`);
        }
        if (/^feat\./i.test(singer)) {
          errors.push(`${loc} 「${songName || "?"}」: singer 不可直接以 feat. 開頭，疑似漏寫 P 主 (${singer})`);
        } else if (/feat\./i.test(singer)) {
          if (!/ feat\. /.test(singer) || /feat\.(?! )/.test(singer) || /Feat\.|FEAT\./.test(singer)) {
            errors.push(`${loc} 「${songName || "?"}」: singer 的 feat. 須為小寫且前後各有一個半形空白 (${singer})`);
          }
        }

        const normSinger = normalizeForCompare(singer);
        if (normSinger) {
          if (!normSingerToVariants.has(normSinger)) {
            normSingerToVariants.set(normSinger, new Map());
          }
          const svMap = normSingerToVariants.get(normSinger);
          if (!svMap.has(singer)) svMap.set(singer, []);
          svMap.get(singer).push(loc);
        }

        const parts = analyzeSingerParts(singer);
        if (parts.baseKey) {
          if (!singerBaseGroups.has(parts.baseKey)) {
            singerBaseGroups.set(parts.baseKey, {
              beforeFeatMap: new Map(),
              featStateMap: new Map(),
            });
          }
          const group = singerBaseGroups.get(parts.baseKey);
          if (!group.beforeFeatMap.has(parts.beforeFeat)) {
            group.beforeFeatMap.set(parts.beforeFeat, []);
          }
          group.beforeFeatMap.get(parts.beforeFeat).push(singer);

          const stateKey = parts.hasFeat ? "with_feat" : "no_feat";
          if (!group.featStateMap.has(stateKey)) {
            group.featStateMap.set(stateKey, []);
          }
          group.featStateMap.get(stateKey).push(singer);
        }
      }
    });
  });

  // 全檔連結重複檢查
  for (const [link, locs] of linkOccurrences.entries()) {
    if (locs.length > 1) {
      errors.push(`songLink 全檔重複 (${link}): 出現在 ${locs.join("、")}`);
    }
  }

  // 同歌名不同歌手檢查
  for (const [songName, sMap] of songNameToSingers.entries()) {
    if (sMap.size > 1) {
      const detail = Array.from(sMap.entries())
        .map(([sg, locs]) => `「${sg}」(${locs.length}筆)`)
        .join(" vs ");
      errors.push(`同歌名不同歌手 「${songName}」: ${detail}`);
    }
  }

  // 正規化撞名／異體字拆分檢查
  for (const [, vMap] of normSongToVariants.entries()) {
    if (vMap.size > 1) {
      const detail = Array.from(vMap.entries())
        .map(([name, locs]) => `「${name}」(${locs.length}筆)`)
        .join(" vs ");
      errors.push(`歌名寫法或異體字不一致: ${detail}`);
    }
  }

  // 正規化歌手寫法衝突檢查
  for (const [, svMap] of normSingerToVariants.entries()) {
    if (svMap.size > 1) {
      const detail = Array.from(svMap.entries())
        .map(([sg, locs]) => `「${sg}」(${locs.length}筆)`)
        .join(" vs ");
      errors.push(`歌手寫法不一致（空白／標點／異體字差異）: ${detail}`);
    }
  }

  // 同歌手主名稱的括號備註與 feat. 一致性檢查
  for (const [, group] of singerBaseGroups.entries()) {
    if (group.beforeFeatMap.size > 1) {
      const detail = Array.from(group.beforeFeatMap.entries())
        .map(([prefix, list]) => `「${prefix}」(${list.length}筆)`)
        .join(" vs ");
      errors.push(`同一歌手括號備註或前綴寫法不一致: ${detail}`);
    }
    if (group.featStateMap.size > 1) {
      const withFeat = Array.from(new Set(group.featStateMap.get("with_feat"))).join(" / ");
      const noFeat = Array.from(new Set(group.featStateMap.get("no_feat"))).join(" / ");
      errors.push(`同一歌手混用帶 feat. 與不帶 feat.：${withFeat} vs ${noFeat}`);
    }
  }

  return {
    errors,
    stats: {
      streamCount: data.length,
      songCount: totalSongs,
      uniqueSongs: songNameToSingers.size,
      uniqueSingers: normSingerToVariants.size,
    },
  };
}

// 直接以 CLI 執行時檢查預設或參數指定的檔案
const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const targetPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_LIST_PATH;
  let data;
  try {
    const raw = fs.readFileSync(targetPath, "utf-8");
    data = JSON.parse(raw);
  } catch (err) {
    console.error(`❌ 無法讀取或解析歌單 JSON (${targetPath}): ${err.message}`);
    process.exit(1);
  }

  const { errors, stats } = validateSongList(data);
  console.log(
    `📊 歌單統計：${stats.streamCount} 場歌枠、${stats.songCount} 筆歌曲、${stats.uniqueSongs} 首唯一歌名、${stats.uniqueSingers} 組唯一歌手`,
  );

  if (errors.length > 0) {
    console.error(`\n❌ 檢查失敗，共發現 ${errors.length} 項問題：`);
    errors.forEach((msg, idx) => {
      console.error(`  ${idx + 1}. ${msg}`);
    });
    process.exit(1);
  }

  console.log("✅ 歌單資料檢查全數通過（0 個錯誤）！");
}
