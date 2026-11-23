var splitRegex = /^(.*?)\s*[\/／]\s*(.*)$/;
var getIndex = 0;
var startIndex = 0;
var songSing = true;

function formatSongTime(rawTime) {
    const parts = (rawTime || '').trim().split(':').map((part) => part.trim());
    if (parts.length === 2) {
        return `00:${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    }
    if (parts.length === 3) {
        return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:${parts[2].padStart(2, '0')}`;
    }
    return (rawTime || '').trim();
}

function cleanSongLink(rawHref) {
    if (!rawHref) return '';
    try {
        const url = new URL(rawHref);
        url.searchParams.delete('pp');
        url.searchParams.delete('si');
        return url.toString();
    } catch {
        return rawHref;
    }
}

var array = [];
var commentBlock = document.querySelectorAll('.ytd-expander#content #content-text')[getIndex];
var songlist = commentBlock.querySelectorAll('span')[0].textContent.split('\n').filter(line => line.trim() !== "");

commentBlock.querySelectorAll('a').forEach((item, index) => {
    var rawTime = item.textContent.trim();
    var lineText = (songlist[index + startIndex] || '').trim();
    var timeIdx = rawTime ? lineText.indexOf(rawTime) : -1;
    var contentPart = (timeIdx !== -1 ? lineText.slice(timeIdx + rawTime.length) : lineText).trim();
    var sepMatch = contentPart.match(splitRegex);
    var partLeft = sepMatch ? sepMatch[1].trim() : contentPart;
    var partRight = sepMatch ? sepMatch[2].trim() : '';

    var data = {
        showDate: true,
        songName: sepMatch ? (songSing ? partRight : partLeft) : contentPart,
        singer: sepMatch ? (songSing ? partLeft : partRight) : '',
        songTime: formatSongTime(rawTime),
        songLink: cleanSongLink(item.href),
    };
    array.push(data);
});
console.log(array);

const streamName = document?.querySelector('h1 yt-formatted-string.ytd-watch-metadata')?.textContent?.trim() || '';
const rawDateText = document?.querySelector('#info-strings yt-formatted-string')?.textContent || '';
const dateMatch = rawDateText.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
const date = dateMatch
    ? `${dateMatch[1]}/${dateMatch[2].padStart(2, '0')}/${dateMatch[3].padStart(2, '0')}`
    : '';
const songData = {
    date,
    streamName,
    showList: true,
    showDate: true,
    songList: array,
};

console.log(songData, 'songData');