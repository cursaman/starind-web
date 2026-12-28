const $ = (s) => document.querySelector(s),
  main = $("main");
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const groups = {
  회사소개: [11, 12, 13, 14, 15],
  제품소개: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 33, 34, 35],
  자료실: [31],
  고객센터: [41, 42, 43],
};
const headings = {
  21: "시스템",
  24: "밸브 및 액츄에이터",
  28: "AVENTICS 유공압부품",
  30: "AIR & GAS 모듈 솔루션",
};
const labels = {
  28: "공압부품 (산업 & 선박)",
  29: "유압부품",
  30: "유체 & AIR 압력 및 유량 Control Unit",
  42: "견적문의",
  43: "고객문의",
};
const title = (id) => labels[id] || catalog[id]?.title || "";
const link = (id, text = title(id)) =>
  '<a href="#' + id + '">' + escapeHTML(text) + "</a>";
const menu = (ids) =>
  ids
    .map(
      (id) =>
        (headings[id] ? "<strong>" + headings[id] + "</strong>" : "") +
        link(id),
    )
    .join("");
$("nav").innerHTML = Object.entries(groups)
  .map(
    ([group, ids]) =>
      '<div><button aria-expanded="false">' +
      group +
      "</button><section>" +
      menu(ids) +
      "</section></div>",
  )
  .join("");
function closeMenu() {
  $("nav").classList.remove("open");
  $("#toggle").setAttribute("aria-expanded", "false");
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-expanded", "false"));
}
$("#toggle").onclick = () =>
  $("#toggle").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
document.onclick = (e) => {
  if (e.target.closest("nav button")) {
    const b = e.target.closest("nav button"),
      open = b.ariaExpanded !== "true";
    document
      .querySelectorAll("nav button")
      .forEach((i) => (i.ariaExpanded = "false"));
    b.ariaExpanded = String(open);
  } else if (!e.target.closest("#toggle")) closeMenu();
};
document.onkeydown = (e) => {
  if (e.key === "Escape") closeMenu();
};
let timer,
  token = "",
  posts = [];
const entries = Object.keys(catalog)
  .filter((k) => k.includes("-"))
  .reverse();
const children = (id) => entries.filter((k) => k.startsWith(id + "-"));
const photo = (src, name, full = src, downloadable = false) =>
  '<a target="_blank" rel="noopener" href="' +
  full +
  '"><img loading="lazy" src="' +
  src +
  '" alt="' +
  escapeHTML(name) +
  '"></a>' +
  (downloadable
    ? `<div class="image-links"><a href="${full}" target="_blank" rel="noopener">원본 보기 ${up}</a><a href="${full}" download="${escapeHTML(name.replace(/[\\/:*?"<>|]/g, "-"))}.${full.split(".").pop()}">이미지 저장 ${down}</a></div>`
    : "");
const downloads = (v) =>
  v.files
    .map(
      (f) =>
        '<a class="btn" href="' +
        f.path +
        '" download="' +
        escapeHTML(f.name) +
        '"><span>PDF</span> ' +
        escapeHTML(f.name) +
        down +
        "</a>",
    )
    .join("");
const cards = (keys) =>
  '<div class="cards">' +
  keys
    .map((k) => {
      const v = catalog[k],
        pic = v.pics[0] || catalog[k.split("-")[0]].pics[0];
      return (
        '<a href="#' +
        k +
        '">' +
        (pic ? '<img loading="lazy" src="' + pic + '" alt="">' : "<b>PDF</b>") +
        escapeHTML(v.title) +
        "</a>"
      );
    })
    .join("") +
  "</div>";
function board(id) {
  return (
    posts
      .filter((p) => p.kind === id)
      .map(
        (p) =>
          "<details><summary>" +
          escapeHTML(p.title) +
          "　" +
          p.created.slice(0, 10) +
          "</summary><p>" +
          escapeHTML(p.body) +
          "</p></details>",
      )
      .join("") +
    (id === "41"
      ? posts.some((p) => p.kind === "41")
        ? ""
        : "등록된 새 공지사항이 없습니다."
      : Object.values(catalog).map(downloads).join(""))
  );
}
const glyph = (path, size = 22, box = 24) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow = glyph("M4 12h16m-7-7 7 7-7 7");
const up = glyph("M5 19 19 5M6 5h13v13", 20);
const down = glyph("M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5", 19);
const products = [
  [
    21,
    "산업용 시스템",
    "선박 · 발전소 · 일반산업",
    "M4 46h48M8 46V23l13 6v-6l13 6v-6l14 7v16M11 24l1-15h6l1 18M15 35h5v5h-5zM26 35h5v5h-5zM37 35h5v5h-5zM14 5h2m5 0h8",
  ],
  [
    24,
    "밸브 및 액츄에이터",
    "선박 · 발전소 · 의료기기",
    "M4 23h5v20H4zM47 23h5v20h-5zM9 27h10a11 11 0 0 1 18 0h10M9 39h10a11 11 0 0 0 18 0h10M24 22v-5h8v5M28 17v-6M17 6h22v5H17zM23 33a5 5 0 1 0 10 0a5 5 0 1 0-10 0M14 27v12m28-12v12",
  ],
  [
    28,
    "AVENTICS 유공압부품",
    "공압부품 · 유압부품",
    "M6 18h31v21H6zM11 18v21m21-21v21M6 23H3v11h3m31-9h13v7H37m8-7v7M12 18v-6h6v6m8 0v-6h6v6M12 39v5m19-5v5M17 23h9m-9 5h9m-9 5h9",
  ],
  [
    30,
    "AIR & GAS 모듈",
    "SCR · LNG · 암모니아",
    "M7 21h14v23H7zM35 21h14v23H35zM11 44v4h6v-4m22 0v4h6v-4M4 26h17m14 0h17M14 21v-5h6m16 0h6v5M21 35h14M28 24v11m0-27a8 8 0 1 1 0 16a8 8 0 1 1 0-16m0 8 3-3M11 31v7m28-7v7",
  ],
];
function home() {
  main.innerHTML = `<section class="hero"><div class="wrap">
<div class="eyebrow">STAR INDUSTRIES</div>
<h1>산업용 유체 제어<br>시스템과 밸브</h1>
<p>선박과 발전소, 산업 현장에 맞는 유공압 시스템을 설계하고 제작합니다.</p>
<div class="actions"><a href="#products">제품 둘러보기 ${arrow}</a><a href="#11">회사소개 ${up}</a></div>
<div class="controls"><button aria-label="이전 배너">${glyph("M15 5l-7 7 7 7")}</button><b>01</b><i></i>03<button aria-label="다음 배너">${glyph("M9 5l7 7-7 7")}</button><button aria-label="자동 재생 정지"></button></div></div></section>
<section class="wrap portfolio" id="products"><div class="eyebrow">PRODUCTS</div><div class="line"><h2>제품소개</h2><a href="#31">기술자료 다운로드 ${down}</a></div>
<div class="tiles">${products.map(([id, name, desc, path]) => `<a href="#${id}"><div>${glyph(path, 54, 56)}${up}</div><h3>${name}</h3><span>${desc}</span></a>`).join("")}</div></section>
<section class="company"><div class="wrap"><div class="eyebrow">TECHNOLOGY</div><h2>스타인더스트리의 보유기술</h2><p>선박의 배기가스 처리부터 발전소의 분진 저감까지,<br>현장에 필요한 제어 장치와 밸브를 개발합니다.</p><div class="actions"><a href="#14">보유기술 보기 ${arrow}</a></div></div></section>
<div class="wrap pair"><section><div class="eyebrow">CUSTOMER SERVICE</div><h2>기술 상담 및 견적문의</h2><a href="tel:0516099977">051-609-9977</a><p>평일 08:30 – 17:30　주말 및 공휴일 휴무</p></section><section>${[
    [42, "견적문의"],
    [43, "고객문의"],
    [31, "자료실"],
    [41, "공지사항"],
  ]
    .map(([id, label]) => `<a href="#${id}">${label}${up}</a>`)
    .join("")}</section></div>`;
  const hero = $(".hero"),
    [prev, next, play] = hero.querySelectorAll("button");
  const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let slide = 0;
  function move(n) {
    slide = (slide + n + 3) % 3;
    hero.dataset.slide = slide;
    $(".controls b").textContent = "0" + (slide + 1);
  }
  function playback(run) {
    clearInterval(timer);
    timer = run ? setInterval(() => move(1), 10000) : null;
    play.innerHTML = glyph(run ? "M9 6v12m6-12v12" : "M8 5v14l10-7Z", 18);
    play.ariaLabel = run ? "자동 재생 정지" : "자동 재생 시작";
  }
  prev.onclick = () => {
    playback(false);
    move(-1);
  };
  next.onclick = () => {
    playback(false);
    move(1);
  };
  play.onclick = () => playback(!timer);
  playback(!motion);
  $(".actions a").onclick = (e) => {
    e.preventDefault();
    $("#products").scrollIntoView({ behavior: motion ? "instant" : "smooth" });
  };
  if (location.hash === "#products") $("#products").scrollIntoView();
}

async function api(route, data) {
  const r = await fetch("/api/" + route, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(data),
  });
  if (!r.ok)
    throw Error(
      r.status === 403
        ? "관리자 키를 확인해 주세요."
        : "입력 내용과 서버 연결을 확인해 주세요.",
    );
  return r.json();
}
const message =
  '<label>내용<textarea name="body" maxlength="4000" rows="7" required></textarea></label>';
const localServer = ["localhost", "127.0.0.1"].includes(location.hostname);
function inquiry(id) {
  if (!localServer) {
    const subject = encodeURIComponent("[스타인더스트리] " + title(id));
    return `<h3>이메일 또는 전화로 문의해 주세요.</h3>
      <p>제품명과 필요한 사양, 연락처를 함께 알려주세요.<br>아래 이메일 버튼을 누르면 메일 앱이 열립니다. 내용을 작성한 후 직접 전송해 주세요.</p>
      <a class="btn" href="mailto:starind@hanmail.net?subject=${subject}">이메일 작성 · starind@hanmail.net</a>
      <a class="btn" href="tel:0516099977">전화 문의 · 051-609-9977</a>
      <p>평일 08:30~17:30　주말·공휴일 휴무</p>`;
  }
  return `<form id="inquiry"><label>성함 또는 회사명<input name="name" maxlength="80" required></label><label>전화번호 또는 이메일<input name="contact" maxlength="150" required></label>${message}<label><input type="checkbox" name="consent" required> 문의 처리를 위한 정보 저장에 동의합니다.</label><p>개발용 접수함입니다. 이 서버에만 저장되며 회사로 발송되지 않습니다.</p><button class="btn">${title(id)} 접수</button><output></output></form>`;
}
async function refresh() {
  if (!localServer) return;
  posts = await fetch("/api/posts").then((r) => r.json());
}
async function admin() {
  const tickets = await api("admin", {});
  await refresh();
  main.innerHTML = `<article class="wrap"><h1>관리자</h1><button class="btn" id="logout">로그아웃</button><h2>문의 관리</h2>${tickets.map((t) => "<details><summary>" + title(t.kind) + " · " + escapeHTML(t.name) + " · " + (t.done ? "완료" : "접수") + "</summary><p>" + escapeHTML(t.created + " UTC · " + t.contact + "\n" + t.body) + '</p><button class="btn" data-status="' + t.id + '">처리 상태 변경</button></details>').join("") || "접수된 문의가 없습니다."}
<h2>게시글 등록</h2><form id="publish"><select name="kind" aria-label="게시판"><option value="41">공지사항</option><option value="31">자료실</option></select><input required name="title" maxlength="150" placeholder="제목">${message}<button class="btn">등록</button></form>${posts.map((p) => '<div class="line">' + escapeHTML(p.title) + '<button data-remove="' + p.id + '">삭제</button></div>').join("")}</article>`;
  $("#logout").onclick = () => {
    token = "";
    render();
  };
  main.querySelectorAll("[data-status],[data-remove]").forEach(
    (b) =>
      (b.onclick = async () => {
        const route = Object.keys(b.dataset)[0];
        if (route === "remove" && !confirm("게시물을 삭제할까요?")) return;
        try {
          await api(route, { id: Number(b.dataset[route]) });
          await admin();
        } catch (e) {
          alert(e.message);
        }
      }),
  );
}
main.onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    x = Object.fromEntries(new FormData(f));
  f.querySelector("button").disabled = true;
  try {
    if (f.id === "inquiry") {
      await api("inquiry", { ...x, kind: location.hash.slice(1) });
      f.innerHTML =
        "<h3>개발용 접수함에 저장했습니다.</h3>" + link("home", "홈으로");
    }
    if (f.id === "login") {
      token = x.key;
      await admin();
    }
    if (f.id === "publish") {
      await api("post", x);
      await admin();
    }
  } catch (err) {
    alert(err.message);
  } finally {
    if (f.querySelector("button")) f.querySelector("button").disabled = false;
  }
};
function render() {
  closeMenu();
  clearInterval(timer);
  scrollTo(0, 0);
  const k = location.hash.slice(1),
    id = k.split("-")[0],
    v = catalog[k];
  document.title = (title(k) ? title(k) + " | " : "") + "㈜스타인더스트리";
  if (localServer && k === "admin") {
    main.innerHTML =
      '<form class="wrap" id="login"><h1>관리자 로그인</h1><input type="password" name="key" placeholder="관리자 접속 키" required><button class="btn">로그인</button></form>';
    return;
  }
  token = "";
  if (k === "search") {
    main.innerHTML =
      '<article class="wrap"><h1>제품 및 보유기술 검색</h1><input type="search" aria-label="제품 검색" placeholder="제품명 또는 키워드를 입력하세요"><div id="results"></div></article>';
    const input = $("input[type=search]");
    input.oninput = () => {
      const keys = [...entries, "29", "30", "33", "34"].filter(
        (key) =>
          !key.startsWith("41") &&
          [
            title(key),
            catalog[key].text,
            title(key.split("-")[0]),
            headings[key.split("-")[0]],
            catalog[key].title,
          ]
            .join(" ")
            .toLowerCase()
            .includes(input.value.trim().toLowerCase()),
      );
      $("#results").innerHTML = keys.length
        ? cards(keys)
        : "검색 결과가 없습니다.";
    };
    input.oninput();
    input.focus();
    return;
  }
  const group = Object.keys(groups).find((g) => groups[g].includes(Number(id)));
  if (!group || (!v && k !== "42" && k !== "43")) return home();
  let body = "";
  if (!v) body = inquiry(id);
  else if (k === "41" || k === "31") body = board(k);
  else {
    const pics = v.pics.length ? v.pics : k === "24-2" ? catalog[24].pics : [];
    body =
      pics
        .map((src, index) =>
          photo(
            src,
            v.title + (pics.length > 1 ? " " + (index + 1) : ""),
            v.originals?.[index],
            group === "제품소개",
          ),
        )
        .join("") + downloads(v);
    if (v.text.trim() && v.text !== v.title) {
      const [intro, info] = v.text.trim().split("\n회사소개\n");
      body += "<p>" + escapeHTML(intro.replace(/^\(\(/, "(")) + "</p>";
      if (info) {
        const fields = info.split("\n");
        body +=
          "<dl>" +
          fields
            .map((field, i) =>
              i % 2
                ? "<dd>" + escapeHTML(field) + "</dd>"
                : "<dt>" + escapeHTML(field) + "</dt>",
            )
            .join("") +
          "</dl>";
      }
    }
    if (k === "15")
      body +=
        '<a class="btn" href="https://map.naver.com/p/search/부산%20사상구%20사상로470번길%2024">네이버 지도에서 보기</a>';
    if (children(k).length) body = cards(children(k)) + body;
    if (k !== id) body += link(id, "← 목록으로");
    if (group === "제품소개")
      body += '<div class="buttons">' + link(42) + link(43) + "</div>";
  }
  const family = Object.keys(headings)
    .reverse()
    .find((key) => Number(id) >= Number(key));
  const section = group === "제품소개" ? headings[family] : group;
  const options = groups[group]
    .map(
      (n) =>
        `<option value="${n}" ${String(n) === id ? "selected" : ""}>${headings[n] ? headings[n] + " · " : ""}${escapeHTML(title(n))}</option>`,
    )
    .join("");
  main.innerHTML =
    '<div class="banner"><div class="wrap">' +
    group +
    '</div></div><div class="wrap layout"><aside>' +
    menu(groups[group]) +
    "</aside><article>" +
    (groups[group].length > 1
      ? `<select class="section-picker" aria-label="하위 메뉴">${options}</select>`
      : "") +
    "<small>" +
    link("home", "홈") +
    "　/　" +
    escapeHTML(section) +
    (group === title(id) ? "" : "　/　" + link(id)) +
    "</small><h1>" +
    escapeHTML(k === "31" ? "기술자료 다운로드" : title(k)) +
    "</h1>" +
    body +
    "</article></div>";
  if ($(".section-picker"))
    $(".section-picker").onchange = (e) => (location.hash = e.target.value);
  document
    .querySelectorAll("aside a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + id));
}
window.onhashchange = render;
render();
refresh()
  .then(() => {
    if (localServer && ["41", "31"].includes(location.hash.slice(1))) render();
  })
  .catch(() => {});
