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
    const b = e.target,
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
const photo = (src, name) =>
  '<a target="_blank" rel="noopener" href="' +
  src +
  '"><img loading="lazy" src="' +
  src +
  '" alt="' +
  escapeHTML(name) +
  '"></a>';
const downloads = (v) =>
  v.files
    .map(
      (f) =>
        '<a class="btn" href="' +
        f.path +
        '" download="' +
        escapeHTML(f.name) +
        '">↓ ' +
        escapeHTML(f.name) +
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
      ? children(id)
          .map(
            (k) =>
              '<div class="line">' +
              link(k, "본 게시글은 테스트 공지사항 입니다.") +
              "<small>20.05.27</small></div>",
          )
          .join("")
      : Object.values(catalog).map(downloads).join(""))
  );
}
function home() {
  main.innerHTML = `<section class="hero"><div class="wrap"><h1>최고의 품질<br>고객만족<br>스타인더스트리의<br>핵심입니다.</h1></div><button aria-label="이전 배너">prev</button><button aria-label="다음 배너">next</button></section>
<section class="gray"><div class="wrap split"><div><h2>제품소개</h2><div class="buttons">${[
    [28, "AVENTICS 유공압부품"],
    [27, "액츄에이터"],
    [24, "비례제어밸브"],
    [21, "시스템"],
    [30, "AIR&GAS 모듈 솔루션"],
  ]
    .map(([id, name]) => link(id, name))
    .join(
      "",
    )}</div></div><img src="media/mainproduct.png" alt="산업용 밸브"></div></section>
<div class="wrap pair"><section><img src="media/maincon1.png" alt=""><h3>고객 만족극대화를 위해 노력하겠습니다.</h3>신속한 대응과 납기 준수<br>거래 안전을 위해 내실경영 구축<br>고객과 함께 성장하는 상생 비즈니스</section><section><img src="media/maincon2.png" alt=""><h3>품질경영에 힘쓰겠습니다.</h3>지속적인 연구개발을 통한 역량 강화<br>품질 불량 제로를 위한 지속적인 모니터링</section>
<section><h2>공지사항</h2>${board("41")}</section><section><h2>고객센터</h2><h3><a href="tel:0516099977">051-609-9977</a></h3>평일 08:30~17:30　주말·공휴일 휴무<div class="buttons">${link(42, "온라인 견적문의") + link(43)}</div></section></div>`;
  const move = () => $(".hero")?.classList.toggle("second");
  document.querySelectorAll(".hero button").forEach(
    (b) =>
      (b.onclick = () => {
        clearInterval(timer);
        move();
      }),
  );
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    timer = setInterval(move, 6500);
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
function inquiry(id) {
  return `<form id="inquiry"><label>성함 또는 회사명<input name="name" maxlength="80" required></label><label>전화번호 또는 이메일<input name="contact" maxlength="150" required></label>${message}<label><input type="checkbox" name="consent" required> 문의 처리를 위한 정보 저장에 동의합니다.</label><p>개발용 접수함입니다. 이 서버에만 저장되며 회사로 발송되지 않습니다.</p><button class="btn">${title(id)} 접수</button><output></output></form>`;
}
async function refresh() {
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
  if (k === "admin") {
    main.innerHTML =
      '<form class="wrap" id="login"><h1>관리자 로그인</h1><input type="password" name="key" placeholder="관리자 접속 키" required><button class="btn">로그인</button></form>';
    return;
  }
  token = "";
  if (k === "search") {
    main.innerHTML =
      '<article class="wrap"><h1>제품 및 보유기술 검색</h1><input type="search" placeholder="제품명 또는 키워드를 입력하세요"><div id="results"></div></article>';
    const input = $("input[type=search]");
    input.oninput = () => {
      const keys = entries.filter(
        (key) =>
          !key.startsWith("41") &&
          [title(key), catalog[key].text, title(key.split("-")[0])]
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
    body = pics.map((src) => photo(src, v.title)).join("") + downloads(v);
    if (v.text !== v.title)
      body += "<p>" + escapeHTML(v.text.trim().replace(/^\(\(/, "(")) + "</p>";
    if (k === "15")
      body +=
        '<a class="btn" href="https://map.naver.com/p/search/부산%20사상구%20사상로470번길%2024">네이버 지도에서 보기</a>';
    if (children(k).length) body += cards(children(k));
    if (k !== id) body += link(id, "← 목록으로");
    if (group === "제품소개")
      body += '<div class="buttons">' + link(42) + link(43) + "</div>";
  }
  main.innerHTML =
    '<div class="banner"><div class="wrap">' +
    group +
    '</div></div><div class="wrap layout"><aside>' +
    menu(groups[group]) +
    "</aside><article><small>" +
    link("home", "Home") +
    "　/　" +
    group +
    "　/　" +
    link(id) +
    "</small><h1>" +
    escapeHTML(title(k)) +
    "</h1>" +
    body +
    "</article></div>";
  document
    .querySelectorAll("aside a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + id));
}
window.onhashchange = render;
render();
refresh()
  .then(() => {
    if (["41", "31", "home", ""].includes(location.hash.slice(1))) render();
  })
  .catch(() => {});
