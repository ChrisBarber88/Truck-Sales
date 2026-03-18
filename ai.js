<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FAINT Sales OS</title>
    <style>
      :root { --bg:#f5f7fb; --card:#fff; --text:#121826; --muted:#667085; --line:#e5e7eb; --brand:#111827; }
      * { box-sizing:border-box; }
      body { margin:0; font-family: Inter, Arial, sans-serif; background:var(--bg); color:var(--text); }
      button,input,textarea,select { font:inherit; }
      .container{ max-width:1400px; margin:0 auto; padding:24px; }
      .row{ display:flex; gap:16px; flex-wrap:wrap; }
      .card{ background:var(--card); border:1px solid var(--line); border-radius:18px; padding:18px; }
      .metric{ flex:1; min-width:220px; }
      .btn{ border:1px solid var(--line); background:#fff; padding:10px 14px; border-radius:12px; cursor:pointer; }
      .btn.primary{ background:var(--brand); color:#fff; border-color:var(--brand); }
      .btn.danger{ background:#7f1d1d; color:#fff; border-color:#7f1d1d; }
      .grid{ display:grid; gap:16px; }
      .grid-2{ grid-template-columns: 1.1fr .9fr; }
      .grid-3{ grid-template-columns: repeat(3, 1fr); }
      .grid-5{ grid-template-columns: repeat(5, 1fr); }
      .input,.textarea,.select{ width:100%; padding:10px 12px; border:1px solid var(--line); border-radius:12px; background:#fff; }
      .textarea{ min-height:90px; resize:vertical; }
      .muted{ color:var(--muted); }
      .badge{ display:inline-block; padding:6px 10px; border-radius:999px; border:1px solid var(--line); font-size:12px; }
      .listItem{ border:1px solid var(--line); border-radius:16px; padding:14px; margin-top:10px; background:#fff; }
      .pillTabs{ display:flex; gap:8px; flex-wrap:wrap; margin:12px 0; }
      .pillTabs button{ padding:10px 12px; border-radius:12px; border:1px solid var(--line); background:#fff; cursor:pointer; }
      .pillTabs button.active{ background:#111827; color:#fff; border-color:#111827; }
      .prospectBtn{ width:100%; text-align:left; padding:14px; border-radius:16px; border:1px solid var(--line); background:#fff; cursor:pointer; }
      .small{ font-size:12px; }
      .progress{ height:10px; background:#e5e7eb; border-radius:999px; overflow:hidden; }
      .progress > div{ height:100%; background:#111827; }
      .authWrap{ max-width:420px; margin:64px auto; }
      .topbar{ display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; flex-wrap:wrap; }
      @media (max-width: 960px){ .grid-2,.grid-3,.grid-5{ grid-template-columns:1fr; } }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
