/* Language: English by default. Korean or Japanese only when chosen with the switch (?lang=ko|ja). */
(function () {
  const LANGS = ["en", "ko", "ja"];
  let lang = "en";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) lang = q;
  } catch (e) {}
  window.LANG = lang;
  document.documentElement.lang = lang;

  const isLoc = (v) => v && typeof v === "object" && !Array.isArray(v) && "en" in v;
  window.T = (v) => (v == null ? "" : isLoc(v) ? (v[lang] != null ? v[lang] : v.en) : v);
  window.UI = (k, ...a) => {
    const v = STR[k];
    if (!v) return k;
    const s = T(v);
    return typeof s === "function" ? s(...a) : s;
  };
  window.langHref = (href) => {
    if (lang === "en" || !href || /^(https?:|mailto:|tel:|#)/.test(href)) return href;
    const [p, h] = href.split("#");
    return p + (p.includes("?") ? "&" : "?") + "lang=" + lang + (h != null ? "#" + h : "");
  };
  window.setLang = (l) => {
    const u = new URL(location.href);
    u.searchParams.delete("lang");
    if (l !== "en") u.searchParams.set("lang", l);
    location.href = u.toString();
  };
  window.applyI18n = (root = document) => {
    root.querySelectorAll("[data-i18n]").forEach((el) => { if (STR[el.dataset.i18n]) el.innerHTML = UI(el.dataset.i18n); });
    [["alt", "data-i18n-alt"], ["aria-label", "data-i18n-aria"], ["placeholder", "data-i18n-ph"], ["title", "data-i18n-title"]].forEach(([attr, key]) => {
      root.querySelectorAll("[" + key + "]").forEach((el) => { const k = el.getAttribute(key); if (STR[k]) el.setAttribute(attr, UI(k)); });
    });
    root.querySelectorAll("a[href]").forEach((a) => {
      const h = a.getAttribute("href");
      if (/\.html(#|$)/.test(h) && !/[?&]lang=/.test(h)) a.setAttribute("href", langHref(h));
    });
  };

  const STR = window.STR = {
    /* navigation and footer */
    "nav.about": { en: "About", ko: "연구실 소개", ja: "研究室紹介" },
    "nav.research": { en: "Research", ko: "연구", ja: "研究" },
    "nav.people": { en: "People", ko: "구성원", ja: "メンバー" },
    "nav.pi": { en: "Principal Investigator", ko: "연구책임자", ja: "研究責任者" },
    "nav.members": { en: "Members", ko: "연구원", ja: "研究員" },
    "nav.publications": { en: "Publications", ko: "논문", ja: "論文" },
    "nav.news": { en: "News", ko: "소식", ja: "ニュース" },
    "nav.contact": { en: "Contact", ko: "문의", ja: "お問い合わせ" },
    "nav.main": { en: "Main menu", ko: "주 메뉴", ja: "メインメニュー" },
    "nav.menu": { en: "Menu", ko: "메뉴", ja: "メニュー" },
    "nav.lang": { en: "Language", ko: "언어", ja: "言語" },
    "foot.lab": { en: "Lab", ko: "연구실", ja: "研究室" },
    "foot.area": { en: "Members area", ko: "구성원 전용", ja: "メンバー専用" },
    "foot.place": { en: "Gwangju Health University, Gwangju", ko: "광주보건대학교, 광주", ja: "光州保健大学、光州" },
    "crumb.home": { en: "Home", ko: "홈", ja: "ホーム" },

    /* shared */
    "explore": { en: "Explore", ko: "자세히 보기", ja: "詳しく見る" },
    "viewpaper": { en: "Read paper", ko: "논문 보기", ja: "論文を見る" },
    "visit": { en: "Visit", ko: "바로가기", ja: "サイトへ" },
    "allpubs": { en: "All publications", ko: "전체 논문", ja: "すべての論文" },
    "join.h": { en: "Measure with us.", ko: "함께 측정할 사람을 찾습니다.", ja: "一緒に測る人を探しています。" },
    "join.p": { en: "We welcome graduate students, researchers and clinical collaborators interested in cortical haemodynamics, geriatric rehabilitation and pain neuroscience.", ko: "대뇌 혈역학, 노인 재활, 통증신경과학에 관심 있는 대학원생, 연구원, 임상 협력자를 언제든 환영합니다.", ja: "大脳の血行動態、高齢者リハビリテーション、痛みの神経科学に関心のある大学院生、研究員、臨床協力者をいつでも歓迎します。" },
    "join.apply": { en: "Get in touch", ko: "문의하기", ja: "お問い合わせ" },
    "join.members": { en: "Meet the team", ko: "구성원 보기", ja: "メンバーを見る" },

    /* home */
    "home.eyebrow": { en: "Gwangju Health University · AI Sports Tech Research Center", ko: "광주보건대학교 · AI스포츠테크연구센터", ja: "光州保健大学 · AIスポーツテック研究センター" },
    "home.h1": { en: "We measure the aging brain <em>while the body is moving.</em>", ko: "우리는 <em>몸이 움직이는 동안</em> 노화하는 뇌를 측정합니다.", ja: "私たちは<em>体が動いている間に</em>老化する脳を測ります。" },
    "home.sub": { en: "Neurophysiology-driven, AI-powered rehabilitation. We record cortical haemodynamics during gait, dual-task and loaded movement, because that is when frailty and pain actually show themselves.", ko: "신경생리 기반 AI 재활. 보행, 이중과제, 부하 운동 중의 대뇌 혈역학을 기록합니다. 노쇠와 통증이 실제로 드러나는 순간이 바로 그때이기 때문입니다.", ja: "神経生理に基づくAIリハビリテーション。歩行、二重課題、負荷運動中の大脳血行動態を記録します。フレイルと痛みが実際に現れるのは、まさにその時だからです。" },
    "home.btn1": { en: "Explore research", ko: "연구 보기", ja: "研究を見る" },
    "home.btn2": { en: "Join the lab", ko: "연구실 참여", ja: "研究室に参加" },
    "home.st1": { en: "Ageing, pain and athletic performance are usually studied in different buildings. <span>They share a substrate: how the cortex allocates resources to a body under load.</span>", ko: "노화, 통증, 운동 수행은 보통 서로 다른 곳에서 연구됩니다. <span>그러나 셋은 같은 바탕을 공유합니다. 부하를 받는 몸에 대뇌가 자원을 어떻게 배분하는가입니다.</span>", ja: "老化、痛み、運動パフォーマンスは普通、別々の場所で研究されます。<span>しかし三つは同じ土台を共有しています。負荷を受ける体に大脳がどう資源を配分するかです。</span>" },
    "home.st2": { en: "We study that substrate directly, with functional near-infrared spectroscopy, non-invasive brain stimulation, motion analysis and multimodal AI.", ko: "우리는 기능적 근적외선 분광법, 비침습적 뇌자극, 동작 분석, 멀티모달 AI로 그 바탕을 직접 연구합니다.", ja: "私たちは機能的近赤外分光法、非侵襲的脳刺激、動作解析、マルチモーダルAIでその土台を直接研究します。" },
    "home.numbers": { en: "The record.", ko: "연구 실적.", ja: "研究実績。" },
    "num.papers": { en: "Peer-reviewed papers", ko: "동료심사 논문", ja: "査読論文" },
    "num.recent": { en: "Papers since 2025", ko: "2025년 이후 논문", ja: "2025年以降の論文" },
    "num.reviews": { en: "Manuscripts reviewed", ko: "국제학술지 심사", ja: "国際誌の査読" },
    "num.journals": { en: "Journals reviewed for", ko: "심사 참여 학술지", ja: "査読した学術誌" },
    "num.note": { en: "Counts from ORCID.", ko: "ORCID 등록 기준입니다.", ja: "ORCID登録に基づく数です。" },
    "home.recent": { en: "Recent publications.", ko: "최근 논문.", ja: "最近の論文。" },
    "home.news": { en: "News.", ko: "소식.", ja: "ニュース。" },
    "news.prev": { en: "Previous news", ko: "이전 소식", ja: "前のニュース" },
    "news.next": { en: "Next news", ko: "다음 소식", ja: "次のニュース" },

    /* flagship */
    "flag.label": { en: "Flagship project · NRF Basic Research · 5 years", ko: "대표 과제 · 한국연구재단 기본연구 · 5개년", ja: "代表課題 · 韓国研究財団 基本研究 · 5か年" },
    "flag.h": { en: "The pain phenotype, made measurable.", ko: "통증 표현형을 측정 가능하게.", ja: "痛みの表現型を、測れるものに。" },
    "flag.p": { en: "Chronic pain is scored with a single number, yet two people with the same score can need opposite treatment. BPS-PPIS learns a bio-psycho-social phenotype from multimodal signals, then matches each phenotype to the intervention most likely to help.", ko: "만성통증은 하나의 숫자로 점수가 매겨지지만, 같은 점수의 두 사람에게 정반대의 치료가 필요할 수 있습니다. BPS-PPIS는 멀티모달 신호에서 생물심리사회 표현형을 학습하고, 각 표현형에 가장 효과적일 중재를 매칭합니다.", ja: "慢性疼痛は一つの数字で採点されますが、同じ点数の二人に正反対の治療が必要なこともあります。BPS-PPISはマルチモーダル信号から生物心理社会的表現型を学習し、各表現型に最も効果が見込める介入を対応させます。" },
    "flag.s1": { en: "Measure", ko: "측정", ja: "測定" },
    "flag.s1p": { en: "fNIRS, HRV, respiration and self-report captured together at rest and during tasks.", ko: "휴식과 과제 중 fNIRS, HRV, 호흡, 자기보고를 함께 수집합니다.", ja: "安静時と課題中にfNIRS、HRV、呼吸、自己報告を同時に収集します。" },
    "flag.s2": { en: "Phenotype", ko: "표현형", ja: "表現型" },
    "flag.s2p": { en: "Multimodal fusion and representation learning sort patients into interpretable subtypes.", ko: "멀티모달 융합과 표현 학습으로 환자를 해석 가능한 하위유형으로 나눕니다.", ja: "マルチモーダル融合と表現学習で、患者を解釈可能な下位型に分けます。" },
    "flag.s3": { en: "Match", ko: "매칭", ja: "マッチング" },
    "flag.s3p": { en: "Reinforcement-learning matching proposes the intervention each subtype is most likely to respond to.", ko: "강화학습 매칭으로 각 하위유형이 가장 잘 반응할 중재를 제안합니다.", ja: "強化学習によるマッチングで、各下位型が最も反応しやすい介入を提案します。" },
    "flag.fund": { en: "Supported by the National Research Foundation of Korea (NRF) grant funded by the Korea government (MSIT). Grant RS-2026-25591593.", ko: "본 연구는 과학기술정보통신부의 재원으로 한국연구재단의 지원을 받아 수행됩니다. 과제번호 RS-2026-25591593.", ja: "本研究は韓国科学技術情報通信部の財源で韓国研究財団の支援を受けて行われています。課題番号 RS-2026-25591593。" },

    /* about */
    "about.h": { en: "Neurophysiology-driven, AI-powered rehabilitation.", ko: "신경생리 기반 AI 재활.", ja: "神経生理に基づくAIリハビリテーション。" },
    "about.sub": { en: "NMS Lab, Novel Medical Science, studies how the brain and body change with age, pain and training, and builds tools that bring those measurements into rehabilitation.", ko: "NMS Lab(신의과학 연구실)은 노화, 통증, 훈련에 따라 뇌와 몸이 어떻게 변하는지 연구하고, 그 측정을 재활 현장으로 가져가는 도구를 만듭니다.", ja: "NMS Lab(新医科学研究室)は、老化、痛み、トレーニングによって脳と体がどう変わるかを研究し、その測定をリハビリテーションの現場に届けるツールを作ります。" },
    "about.mission": { en: "We focus on older adults and people with chronic musculoskeletal pain, and on the community sites where their rehabilitation actually happens.", ko: "노인과 만성 근골격계 통증이 있는 사람들, 그리고 그들의 재활이 실제로 이루어지는 지역사회 현장에 집중합니다.", ja: "高齢者と慢性筋骨格系疼痛のある人、そしてそのリハビリが実際に行われる地域の現場に焦点を当てています。" },
    "about.principles": { en: "Our principles.", ko: "연구 원칙.", ja: "研究の原則。" },
    "about.p1h": { en: "Measure", ko: "측정", ja: "測定" },
    "about.p1": { en: "We record the brain and body during movement, not only at rest, with fNIRS, HRV, respiration and motion analysis.", ko: "fNIRS, HRV, 호흡, 동작 분석으로 휴식 중만이 아니라 움직이는 동안의 뇌와 몸을 기록합니다.", ja: "fNIRS、HRV、呼吸、動作解析で、安静時だけでなく動いている間の脳と体を記録します。" },
    "about.p2h": { en: "Test", ko: "검증", ja: "検証" },
    "about.p2": { en: "We test interventions with randomised controlled trials, systematic reviews and meta-analyses.", ko: "무작위 대조시험, 체계적 문헌고찰, 메타분석으로 중재를 검증합니다.", ja: "ランダム化比較試験、系統的レビュー、メタ分析で介入を検証します。" },
    "about.p3h": { en: "Deploy", ko: "적용", ja: "実装" },
    "about.p3": { en: "We validate models in living labs and community sites so that they work outside the laboratory.", ko: "모델을 리빙랩과 지역사회 현장에서 검증해 연구실 밖에서도 작동하게 합니다.", ja: "モデルをリビングラボと地域の現場で検証し、研究室の外でも機能するようにします。" },
    "about.infra": { en: "Where we measure.", ko: "측정 거점.", ja: "測定の拠点。" },
    "about.i1h": { en: "Smart Care Village", ko: "스마트케어빌리지", ja: "スマートケアビレッジ" },
    "about.i1": { en: "Buk-gu, Gwangju. A community of more than 5,000 residents. Body alignment and gait analysis.", ko: "광주 북구. 입주민 5천여 명의 지역사회. 체형 분석과 보행 분석.", ja: "光州・北区。住民5,000人以上のコミュニティ。体型分析と歩行分析。" },
    "about.i2h": { en: "AI Healthcare Donggu Tower, lifelog centre", ko: "AI헬스케어 동구타워 라이프로그센터", ja: "AIヘルスケア東区タワー ライフログセンター" },
    "about.i2": { en: "fNIRS, spirometry, gait analysis, EEG, grip strength and muscle haemodynamics.", ko: "fNIRS, 폐활량 측정, 보행 분석, 뇌파, 악력, 근육 혈역학.", ja: "fNIRS、肺活量測定、歩行分析、脳波、握力、筋血行動態。" },
    "about.i3h": { en: "AI Healthcare Donggu Tower, testbed", ko: "AI헬스케어 동구타워 테스트베드", ja: "AIヘルスケア東区タワー テストベッド" },
    "about.i3": { en: "fNIRS, respiration monitoring, HRV, muscle haemodynamics, grip strength, EEG and AI body alignment analysis.", ko: "fNIRS, 호흡 모니터링, HRV, 근육 혈역학, 악력, 뇌파, AI 체형 분석.", ja: "fNIRS、呼吸モニタリング、HRV、筋血行動態、握力、脳波、AI体型分析。" },

    /* research */
    "research.h": { en: "Four questions, one instrument set.", ko: "네 가지 질문, 하나의 측정 체계.", ja: "四つの問い、一つの計測体系。" },
    "research.sub": { en: "Across frailty, pain, movement and prediction, we ask how the cortex handles a body under load.", ko: "노쇠, 통증, 움직임, 예측에 걸쳐 부하를 받는 몸을 대뇌가 어떻게 다루는지 묻습니다.", ja: "フレイル、痛み、動き、予測にわたり、負荷を受ける体を大脳がどう扱うかを問います。" },
    "proj.h": { en: "Funded projects.", ko: "연구과제.", ja: "研究課題。" },
    "proj.sub": { en: "National grants, institutional support and contracted work that carry the lab's questions into practice.", ko: "국가 연구과제, 교내 과제, 연구용역으로 연구실의 질문을 현장으로 옮깁니다.", ja: "国の研究課題、学内課題、受託研究を通じて、研究室の問いを現場へつなげています。" },
    "proj.grants": { en: "Research grants", ko: "연구과제", ja: "研究課題" },
    "proj.contracts": { en: "Contracts and consulting", ko: "용역·컨설팅", ja: "受託研究・コンサルティング" },
    "proj.pi": { en: "Principal Investigator", ko: "연구책임자", ja: "研究責任者" },
    "proj.co": { en: "Participating Researcher", ko: "참여연구원", ja: "参加研究員" },
    "proj.lead": { en: "Lead, planning and editing", ko: "기획·편집 총괄", ja: "企画・編集統括" },
    "proj.flag": { en: "Main project", ko: "대표 과제", ja: "代表課題" },
    "proj.progress": { en: "In progress", ko: "진행 중", ja: "進行中" },
    "proj.funder": { en: "Funder", ko: "지원기관", ja: "支援機関" },
    "proj.client": { en: "Client", ko: "발주처", ja: "発注者" },
    "proj.partners": { en: "Partners", ko: "참여기관", ja: "参加機関" },
    "proj.role": { en: "Role", ko: "역할", ja: "役割" },
    "proj.scope": { en: "Scope", ko: "주요 내용", ja: "主な内容" },
    "proj.period": { en: "Period", ko: "기간", ja: "期間" },
    "proj.amount": { en: "Funding", ko: "연구비", ja: "研究費" },
    "proj.asPI": { en: "as PI", ko: "책임 과제", ja: "責任課題" },
    "proj.total": { en: "Total grant funding", ko: "참여 과제 총 연구비", ja: "参加課題の総研究費" },
    "nav.projects": { en: "Projects", ko: "연구과제", ja: "研究課題" },
    "proj.site": { en: "BPS-PPIS study site", ko: "BPS-PPIS 연구 사이트", ja: "BPS-PPIS 研究サイト" },
    "pw.h": { en: "Enter password", ko: "비밀번호 입력", ja: "パスワード入力" },
    "pw.p": { en: "The BPS-PPIS study site is for research staff.", ko: "BPS-PPIS 연구 사이트는 연구진 전용입니다.", ja: "BPS-PPIS研究サイトは研究スタッフ専用です。" },
    "pw.ok": { en: "Open", ko: "들어가기", ja: "開く" },
    "pw.cancel": { en: "Cancel", ko: "취소", ja: "キャンセル" },
    "pw.err": { en: "Incorrect password.", ko: "비밀번호가 올바르지 않습니다.", ja: "パスワードが正しくありません。" },
    "viewproject": { en: "View project", ko: "과제 보기", ja: "課題を見る" },
    "readarticle": { en: "Read article", ko: "기사 보기", ja: "記事を読む" },
    "allnews": { en: "All news", ko: "전체 소식", ja: "すべてのニュース" },
    "research.vnote": { en: "Panels are illustrative displays generated from simple models, not measured data.", ko: "각 패널은 단순 모델로 생성한 예시 화면이며 실제 측정 자료가 아닙니다.", ja: "各パネルは単純なモデルで生成した例示表示であり、実測データではありません。" },
    "pi.tools": { en: "Built by the lab.", ko: "직접 개발한 도구.", ja: "研究室が開発したツール。" },
    "pi.toolsSub": { en: "Apps and platforms developed by the PI to take measurement out of the lab and into clinics, communities and classrooms.", ko: "측정을 실험실 밖의 임상, 지역사회, 교실로 옮기기 위해 연구책임자가 직접 개발한 앱과 플랫폼입니다.", ja: "計測を研究室の外の臨床、地域、教室へ広げるために研究責任者が開発したアプリとプラットフォームです。" },
    "tool.live": { en: "Live", ko: "운영 중", ja: "運用中" },
    "tool.validated": { en: "Validated", ko: "검증 완료", ja: "検証済み" },
    "tool.prototype": { en: "Prototype", ko: "시제품", ja: "試作" },
    "tool.dev": { en: "In development", ko: "개발 중", ja: "開発中" },
    "research.key": { en: "Key studies", ko: "주요 연구", ja: "主な研究" },

    /* PI */
    "pi.label": { en: "Principal Investigator", ko: "연구책임자", ja: "研究責任者" },
    "pi.roles": { en: "Roles", ko: "주요 역할", ja: "主な役割" },
    "pi.edu": { en: "Education", ko: "학력", ja: "学歴" },
    "pi.exp": { en: "Experience", ko: "경력", ja: "経歴" },
    "pi.selected": { en: "Selected publications.", ko: "대표 논문.", ja: "代表論文。" },

    /* members */
    "members.h": { en: "The people behind the recordings.", ko: "측정 뒤에 있는 사람들.", ja: "計測を支える人たち。" },
    "members.sub": { en: "Everyone here collects data as well as analyses it.", ko: "이곳의 모두가 데이터를 직접 수집하고 분석합니다.", ja: "ここでは全員がデータを自ら収集し、分析します。" },

    /* publications */
    "pubs.sub": { en: "Research works registered in ORCID. Select a title to open the article via its DOI.", ko: "ORCID에 등록된 연구 실적입니다. 제목을 누르면 DOI로 원문이 열립니다.", ja: "ORCIDに登録された研究業績です。タイトルを選ぶとDOIで原文が開きます。" },
    "pubs.search": { en: "Search titles and journals", ko: "제목·학술지 검색", ja: "タイトル・学術誌を検索" },
    "pubs.searchA": { en: "Search publications", ko: "논문 검색", ja: "論文検索" },
    "pubs.year": { en: "Filter by year", ko: "연도별 보기", ja: "年で絞り込み" },
    "pubs.all": { en: "All", ko: "전체", ja: "すべて" },
    "pubs.count": { en: (n, t) => `${n} of ${t} works`, ko: (n, t) => `전체 ${t}편 중 ${n}편`, ja: (n, t) => `全${t}件中${n}件` },
    "pubs.n": { en: (n) => `${n} works`, ko: (n) => `${n}편`, ja: (n) => `${n}件` },
    "pubs.none": { en: "No matching works.", ko: "검색 결과가 없습니다.", ja: "該当する論文はありません。" },

    /* contact */
    "contact.h": { en: "Work with the lab.", ko: "연구실과 함께하기.", ja: "研究室と一緒に。" },
    "contact.sub": { en: "We welcome inquiries about joining the lab and research collaboration.", ko: "연구실 참여와 공동연구 문의를 환영합니다.", ja: "研究室への参加と共同研究のお問い合わせを歓迎します。" },
    "contact.p": { en: "We collaborate with clinicians, engineers and international groups working on ageing, pain and human performance. Please send a brief CV and a paragraph on what you would like to measure.", ko: "노화, 통증, 인간 수행을 연구하는 임상가, 공학자, 해외 연구진과 협력합니다. 간단한 이력서와 함께 무엇을 측정하고 싶은지 한 문단으로 적어 보내 주세요.", ja: "老化、痛み、ヒューマンパフォーマンスに取り組む臨床家、エンジニア、海外の研究者と協力しています。簡単な履歴書と、何を測りたいかを一段落で書いてお送りください。" },
    "contact.lab": { en: "Lab", ko: "연구실", ja: "研究室" },
    "contact.dept": { en: "Department", ko: "소속", ja: "所属" },
    "contact.addr": { en: "Location", ko: "위치", ja: "所在地" },
    "contact.email": { en: "Email", ko: "이메일", ja: "メール" },
    "contact.mail": { en: "Send email", ko: "이메일 보내기", ja: "メールを送る" },
    "contact.map": { en: "Map of Gwangju Health University", ko: "광주보건대학교 지도", ja: "光州保健大学の地図" },
    "news.empty": { en: "No news yet.", ko: "아직 소식이 없습니다.", ja: "まだニュースはありません。" }
  };
})();
