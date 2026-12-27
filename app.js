let tracks = JSON.parse(localStorage.getItem('aw_tracks') || '[]');
let curIdx = -1, shuffle = false, repeat = false;
let recorder, chunks = [], recording = false;
const audio = document.getElementById('core-audio');

const vibro = (ms = 15) => navigator.vibrate && navigator.vibrate(ms);

function switchView(v) {
    vibro();
    document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-' + v).classList.add('active');
    document.getElementById('tab-btn-' + v).classList.add('active');
    document.getElementById('chat-dock').style.display = v === 'chat' ? 'flex' : 'none';
}

function saveStore() {
    localStorage.setItem('aw_tracks', JSON.stringify(tracks.filter(t => !t.local)));
}

document.getElementById('file-picker').addEventListener('change', e => {
    for (let f of e.target.files) {
        tracks.push({ title: f.name.replace(/\.[^/.]+$/, ""), artist: "Файл с устройства", url: URL.createObjectURL(f), cover: "", local: true });
    }
    renderList();
    if (curIdx === -1 && tracks.length) playIdx(0);
});

function renderList() {
    const box = document.getElementById('track-list');
    if (!tracks.length) {
        box.innerHTML = '<p style="color:var(--text-dim);text-align:center;margin-top:40px;">Добавь файлы или найди треки в чате</p>';
        return;
    }
    box.innerHTML = tracks.map((t, i) => `
        <div class="track-row ${i === curIdx ? 'playing' : ''}" onclick="playIdx(${i})">
            <div class="art-box">${t.cover ? `<img src="${t.cover}">` : '🎵'}</div>
            <div class="meta-box"><div class="t-name">${t.title}</div><div class="t-sub">${t.artist}</div></div>
            <div class="bars"><i></i><i></i><i></i></div>
        </div>
    `).join('');
}

function playIdx(i) {
    function syncUI(title, artist, cover, playing) {
    ['mini-title', 'big-title'].forEach(id => document.getElementById(id).textContent = title);
    ['mini-sub', 'big-sub'].forEach(id => document.getElementById(id).textContent = artist);
    ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = playing ? '⏸' : '▶');
    document.getElementById('big-art-box').classList.toggle('playing', playing);
    const bg = document.getElementById('ambient-bg');
    if (cover) {
        const hd = cover.replace('100x100bb', '600x600bb');
        ['mini-art', 'big-art'].forEach(id => { const el = document.getElementById(id); el.src = hd; el.hidden = false; });
        ['mini-note', 'big-note'].forEach(id => document.getElementById(id).hidden = true);
        bg.style.backgroundImage = `url(${hd})`;
    } else {
        ['mini-art', 'big-art'].forEach(id => document.getElementById(id).hidden = true);
        ['mini-note', 'big-note'].forEach(id => document.getElementById(id).hidden = false);
        bg.style.backgroundImage = 'none';
    }
}

function togglePlay() {
    if (!audio.src) return;
    vibro();
    if (audio.paused) { audio.play(); ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = '⏸'); document.getElementById('big-art-box').classList.add('playing'); }
    else { audio.pause(); ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = '▶'); document.getElementById('big-art-box').classList.remove('playing'); }
}

function skipNext() {
    if (!tracks.length) return;
    playIdx(shuffle ? Math.floor(Math.random() * tracks.length) : (curIdx + 1) % tracks.length);
}

function skipPrev() {
    if (!tracks.length) return;
    playIdx((curIdx - 1 + tracks.length) % tracks.length);
}

audio.addEventListener('ended', () => repeat ? playIdx(curIdx) : skipNext());
audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    document.getElementById('progress').value = (audio.currentTime / audio.duration) * 100;
    document.getElementById('t-cur').textContent = fmt(audio.currentTime);
    document.getElementById('t-end').textContent = fmt(audio.duration);
});

const scrub = v => { if (audio.duration) audio.currentTime = (v / 100) * audio.duration; };
const fmt = s => `${Math.floor(s / 60)}:${Math.floor(s % 60) < 10 ? '0' : ''}${Math.floor(s % 60)}`;
const toggleSheet = open => { vibro(); document.getElementById('now-playing').classList.toggle('open', open); };
const toggleShuffle = () => { vibro(); shuffle = !shuffle; document.getElementById('btn-shuf').style.opacity = shuffle ? '1' : '0.4'; };
const toggleRepeat = () => { vibro(); repeat = !repeat; document.getElementById('btn-rep').style.opacity = repeat ? '1' : '0.4'; };
const clearTracks = () => { if (confirm('Очистить список?')) { tracks = []; curIdx = -1; saveStore(); renderList(); } };

    if (i < 0 || i >= tracks.length) return;
    vibro(20);
    curIdx = i;
    audio.src = tracks[i].url;
    audio.play();
    syncUI(tracks[i].title, tracks[i].artist, tracks[i].cover, true);
    renderList();
}
function syncUI(title, artist, cover, playing) {
    ['mini-title', 'big-title'].forEach(id => document.getElementById(id).textContent = title);
    ['mini-sub', 'big-sub'].forEach(id => document.getElementById(id).textContent = artist);
    ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = playing ? '⏸' : '▶');
    document.getElementById('big-art-box').classList.toggle('playing', playing);
    const bg = document.getElementById('ambient-bg');
    if (cover) {
        const hd = cover.replace('100x100bb', '600x600bb');
        ['mini-art', 'big-art'].forEach(id => { const el = document.getElementById(id); el.src = hd; el.hidden = false; });
        ['mini-note', 'big-note'].forEach(id => document.getElementById(id).hidden = true);
        bg.style.backgroundImage = `url(${hd})`;
    } else {
        ['mini-art', 'big-art'].forEach(id => document.getElementById(id).hidden = true);
        ['mini-note', 'big-note'].forEach(id => document.getElementById(id).hidden = false);
        bg.style.backgroundImage = 'none';
    }
}

function togglePlay() {
    if (!audio.src) return;
    vibro();
    if (audio.paused) { audio.play(); ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = '⏸'); document.getElementById('big-art-box').classList.add('playing'); }
    else { audio.pause(); ['mini-play', 'big-play'].forEach(id => document.getElementById(id).textContent = '▶'); document.getElementById('big-art-box').classList.remove('playing'); }
}

function skipNext() {
    if (!tracks.length) return;
    playIdx(shuffle ? Math.floor(Math.random() * tracks.length) : (curIdx + 1) % tracks.length);
}

function skipPrev() {
    if (!tracks.length) return;
    playIdx((curIdx - 1 + tracks.length) % tracks.length);
}

audio.addEventListener('ended', () => repeat ? playIdx(curIdx) : skipNext());
audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    document.getElementById('progress').value = (audio.currentTime / audio.duration) * 100;
    document.getElementById('t-cur').textContent = fmt(audio.currentTime);
    document.getElementById('t-end').textContent = fmt(audio.duration);
});

const scrub = v => { if (audio.duration) audio.currentTime = (v / 100) * audio.duration; };
const fmt = s => `${Math.floor(s / 60)}:${Math.floor(s % 60) < 10 ? '0' : ''}${Math.floor(s % 60)}`;
const toggleSheet = open => { vibro(); document.getElementById('now-playing').classList.toggle('open', open); };
const toggleShuffle = () => { vibro(); shuffle = !shuffle; document.getElementById('btn-shuf').style.opacity = shuffle ? '1' : '0.4'; };
const toggleRepeat = () => { vibro(); repeat = !repeat; document.getElementById('btn-rep').style.opacity = repeat ? '1' : '0.4'; };
const clearTracks = () => { if (confirm('Очистить список?')) { tracks = []; curIdx = -1; saveStore(); renderList(); } };
async function handleSearch(customQ) {
let searchMode = 'all';
function setFilter(mode, el) {
    vibro();
    searchMode = mode;
    document.querySelectorAll('.f-chip').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
}

async function handleSearch(customQ) {
    const inp = document.getElementById('query-input');
    const q = customQ || inp.value.trim();
    if (!q) return;
    if (!customQ) inp.value = '';
    vibro();
    pushBubble(q, 'user');
    const bot = pushBubble('🌍 Ищу по миру...', 'bot');
    const query = searchMode === 'remix' ? `${q} remix phonk` : q;
    let items = [];

    try {
        if (searchMode === 'full' || searchMode === 'all' || searchMode === 'remix') {
            const aRes = await fetch(`https://audius.co{encodeURIComponent(query)}&limit=4`);
            const aData = await aRes.json();
            if (aData.data) aData.data.forEach(x => items.push({
                title: x.title, artist: x.user.name, cover: x.artwork ? x.artwork['150x150'] : '',
                url: `https://audius.co{x.id}/stream`, tag: 'FULL'
            }));
        }
        if (searchMode === 'all') {
            const iRes = await fetch(`https://apple.com{encodeURIComponent(q)}&media=music&limit=3`);
            const iData = await iRes.json();
            if (iData.results) iData.results.forEach(x => items.push({
                title: x.trackName, artist: x.artistName, cover: x.artworkUrl100, url: x.previewUrl, tag: '30s'
            }));
        }
        if (!items.length) { bot.textContent = 'Ничего не нашёл 😔 Попробуй другой фильтр.'; return; }
        bot.innerHTML = 'Найдено:' + items.map(x => {
            const t = x.title.replace(/'/g, ""), a = x.artist.replace(/'/g, "");
            return `<div class="res-card"><img src="${x.cover || ''}"><div style="flex:1;overflow:hidden;"><div class="t-name">${x.title}<span class="badge-tag">${x.tag}</span></div><div class="t-sub">${x.artist}</div><div class="res-actions"><button class="r-btn listen" onclick="playNet('${x.url}','${t}','${a}','${x.cover}')">▶ Слушать</button><button class="r-btn add" onclick="addNet('${x.url}','${t}','${a}','${x.cover}')">+ В медиатеку</button></div></div></div>`;
        }).join('');
    } catch (e) { bot.textContent = 'Ошибка поиска. Проверь интернет.'; }
}

}

function pushBubble(text, who) {
    const feed = document.getElementById('chat-feed');
    const div = document.createElement('div');
    div.className = 'bubble ' + who;
    div.textContent = text;
    feed.appendChild(div);
    document.getElementById('tab-chat').scrollTop = 99999;
    return div;
}

function playNet(url, t, a, c) { vibro(); audio.src = url; audio.play(); syncUI(t, a, c, true); }
function addNet(url, t, a, c) { vibro(30); tracks.push({ title: t, artist: a, url, cover: c, local: false }); saveStore(); renderList(); pushBubble(`Добавлено: «${t}»`, 'bot'); }

function configShazam() {
    const k = prompt('Вставь бесплатный RapidAPI Key для Shazam:', localStorage.getItem('aw_shazam') || '');
    if (k !== null) { localStorage.setItem('aw_shazam', k.trim()); pushBubble('🔑 Ключ Shazam сохранён!', 'bot'); }
}

async function toggleMic() {
    const btn = document.getElementById('mic-trigger');
    if (!recording) {
        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            recorder = new MediaRecorder(s); chunks = [];
            recorder.ondataavailable = e => chunks.push(e.data);
            recorder.onstop = () => shazamBlob(new Blob(chunks, { type: 'audio/webm' }));
            recorder.start(); recording = true; btn.classList.add('recording'); vibro(40);
            setTimeout(() => { if (recording) toggleMic(); }, 6000);
        } catch (e) { pushBubble('Дай разрешение на микрофон в настройках Android.', 'bot'); }
    } else { recorder.stop(); recording = false; btn.classList.remove('recording'); }
}

document.getElementById('media-picker').addEventListener('change', e => {
    if (e.target.files[0]) { pushBubble(`📎 ${e.target.files[0].name}`, 'user'); shazamBlob(e.target.files[0]); }
});

async function shazamBlob(blob) {
    const key = localStorage.getItem('aw_shazam');
    const bot = pushBubble('🎧 Распознаю мелодию...', 'bot');
    if (!key) { bot.innerHTML = 'Нажми <b>API Ключ</b> вверху чата и вставь бесплатный ключ Shazam (RapidAPI).'; return; }
    try {
        const fd = new FormData(); fd.append('upload_file', blob, 'rec.webm');
        const r = await fetch('https://rapidapi.com', { method: 'POST', headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': 'https://rapidapi.com' }, body: fd });
        const d = await r.json();
        if (d && d.track) { const res = `${d.track.subtitle} - ${d.track.title}`; bot.textContent = `🔥 Нашёл: ${res}`; handleSearch(res); }
        else bot.textContent = 'Не удалось распознать 😔';
    } catch (e) { bot.textContent = 'Ошибка Shazam API. Проверь ключ.'; }
}

renderList();
async function handleSearch(customQ) {
    const inp = document.getElementById('query-input');
    const q = customQ || inp.value.trim();
    if (!q) return;
    if (!customQ) inp.value = '';
    vibro();
    pushBubble(q, 'user');
    const bot = pushBubble('🌍 Ищу по миру...', 'bot');
    const query = searchMode === 'remix' ? `${q} remix phonk` : q;
    let items = [];
    try {
        if (searchMode === 'full' || searchMode === 'all' || searchMode === 'remix') {
            const aRes = await fetch(`https://audius.co{encodeURIComponent(query)}&limit=4`);
            const aData = await aRes.json();
            if (aData.data) aData.data.forEach(x => items.push({ title: x.title, artist: x.user.name, cover: x.artwork ? x.artwork['150x150'] : '', url: `https://audius.co{x.id}/stream`, tag: 'FULL' }));
        }
        if (searchMode === 'all') {
            const iRes = await fetch(`https://apple.com{encodeURIComponent(q)}&media=music&limit=3`);
            const iData = await iRes.json();
            if (iData.results) iData.results.forEach(x => items.push({ title: x.trackName, artist: x.artistName, cover: x.artworkUrl100, url: x.previewUrl, tag: '30s' }));
        }
        if (!items.length) { bot.textContent = 'Ничего не нашёл 😔 Попробуй другой фильтр.'; return; }
        bot.innerHTML = 'Найдено:' + items.map(x => {
            const t = x.title.replace(/'/g, ""), a = x.artist.replace(/'/g, "");
            return `<div class="res-card"><img src="${x.cover || ''}"><div style="flex:1;overflow:hidden;"><div class="t-name">${x.title}<span class="badge-tag">${x.tag}</span></div><div class="t-sub">${x.artist}</div><div class="res-actions"><button class="r-btn listen" onclick="playNet('${x.url}','${t}','${a}','${x.cover}')">▶ Слушать</button><button class="r-btn add" onclick="addNet('${x.url}','${t}','${a}','${x.cover}')">+ В медиатеку</button></div></div></div>`;
        }).join('');
    } catch (e) { bot.textContent = 'Ошибка поиска. Проверь интернет.'; }
}

function pushBubble(text, who) {
    const feed = document.getElementById('chat-feed');
    const div = document.createElement('div');
    div.className = 'bubble ' + who;
    div.textContent = text;
    feed.appendChild(div);
    document.getElementById('tab-chat').scrollTop = 99999;
    return div;
}

function playNet(url, t, a, c) { vibro(); audio.src = url; audio.play(); syncUI(t, a, c, true); }
function addNet(url, t, a, c) { vibro(30); tracks.push({ title: t, artist: a, url, cover: c, local: false }); saveStore(); renderList(); pushBubble(`Добавлено: «${t}»`, 'bot'); }

function configShazam() {
    const k = prompt('Вставь бесплатный RapidAPI Key для Shazam:', localStorage.getItem('aw_shazam') || '');
    if (k !== null) { localStorage.setItem('aw_shazam', k.trim()); pushBubble('🔑 Ключ Shazam сохранён!', 'bot'); }
}

async function toggleMic() {
    const btn = document.getElementById('mic-trigger');
    if (!recording) {
        try {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            recorder = new MediaRecorder(s); chunks = [];
            recorder.ondataavailable = e => chunks.push(e.data);
            recorder.onstop = () => shazamBlob(new Blob(chunks, { type: 'audio/webm' }));
            recorder.start(); recording = true; btn.classList.add('recording'); vibro(40);
            setTimeout(() => { if (recording) toggleMic(); }, 6000);
        } catch (e) { pushBubble('Дай разрешение на микрофон в настройках Android.', 'bot'); }
    } else { recorder.stop(); recording = false; btn.classList.remove('recording'); }
}

document.getElementById('media-picker').addEventListener('change', e => {
    if (e.target.files[0]) { pushBubble(`📎 ${e.target.files[0].name}`, 'user'); shazamBlob(e.target.files[0]); }
});

async function shazamBlob(blob) {
    const key = localStorage.getItem('aw_shazam');
    const bot = pushBubble('🎧 Распознаю мелодию...', 'bot');
    if (!key) { bot.innerHTML = 'Нажми <b>API Ключ</b> вверху чата и вставь бесплатный ключ Shazam (RapidAPI).'; return; }
    try {
        const fd = new FormData(); fd.append('upload_file', blob, 'rec.webm');
        const r = await fetch('https://rapidapi.com', { method: 'POST', headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': 'https://rapidapi.com' }, body: fd });
        const d = await r.json();
        if (d && d.track) { const res = `${d.track.subtitle} - ${d.track.title}`; bot.textContent = `🔥 Нашёл: ${res}`; handleSearch(res); }
        else bot.textContent = 'Не удалось распознать 😔';
    } catch (e) { bot.textContent = 'Ошибка Shazam API. Проверь ключ.'; }
}

renderList();
