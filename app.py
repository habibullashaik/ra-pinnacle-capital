"""Index Infinity website.  Run:
  pip install flask
  ADMIN_PASSWORD="choose-a-long-one" python app.py      -> http://127.0.0.1:5000
  (Windows PowerShell: $env:ADMIN_PASSWORD="..."; python app.py)
"""
import os, json, re, secrets, sqlite3, hmac
from datetime import date, datetime, timedelta, timezone
from functools import wraps
from flask import Flask, request, session, redirect, url_for, render_template_string, g, abort, flash, send_file
from jinja2 import DictLoader
from werkzeug.security import generate_password_hash, check_password_hash

def now():  # India time, wherever the server is
    return datetime.now(timezone(timedelta(hours=5, minutes=30)))

# ---- EDIT YOUR COMPANY DETAILS HERE ----
CO = dict(name="RA Pinnacle Capital Pvt. Ltd.", director="Rajesh", phone="+91 XXXXX XXXXX",
          email="info@rapinnaclecapital.com", support="support@rapinnaclecapital.com", cin="U64990TS2026PTC219793", address="Unit No. 1002, Shanmukh Empire, Plot No. 83, Swamy Ayyappa Society, Madhapur, Hyderabad, Telangana - 500081",
          sebi="Add SEBI registration number")

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax",
                  SESSION_COOKIE_SECURE=os.environ.get("HTTPS") == "1")
DB = os.environ.get("DB_PATH", "site.db")
SCHEMA = """
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, phone TEXT, email TEXT UNIQUE,
 pw TEXT, joined TEXT, last_login TEXT, logins INTEGER DEFAULT 0, accepted TEXT);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, uid INTEGER, day TEXT, amount REAL, note TEXT);
CREATE TABLE IF NOT EXISTS trades(id INTEGER PRIMARY KEY, uid INTEGER, day TEXT, segment TEXT,
 instrument TEXT, side TEXT, qty REAL, entry REAL, exit REAL);
"""
SEGMENTS = [
 ("Stock Cash", "Company shares", "Business results, trend, volume, support and resistance."),
 ("Stock Futures", "Futures on single shares", "Price with open interest, rollover, basis and margin needs."),
 ("Stock Options", "Calls and puts on shares", "Option chain, implied volatility, event risk and liquidity."),
 ("Index Futures", "NIFTY and other index futures", "Market breadth, key levels, global cues and position build-up."),
 ("Index Options", "NIFTY and other index options", "Option-chain positioning, volatility, time decay and scenarios."),
 ("Commodity Market", "Gold, silver, crude, gas", "Global prices, currency effect, inventories and seasonality."),
 ("Forex Market", "Exchange-traded currency derivatives", "Rate decisions, economic data and permitted INR pairs."),
]
BASICS = [
 ("Markets carry risk", "You can lose money. In futures and options, losses can be large and fast; futures and option selling can lose more than the margin paid."),
 ("Research is not a guarantee", "Targets and stop losses are views, not promises. Prices can gap past a stop loss."),
 ("Options lose time value", "An option can lose value even if the market does not move, and can expire worthless."),
 ("You decide", "Act only after weighing the research against your own goals and risk appetite. Never trade with borrowed or essential money."),
 ("Protect your account", "Never share your broker password or OTP with anyone, including us."),
]

def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB); g.db.row_factory = sqlite3.Row
    return g.db

@app.teardown_appcontext
def close(_):
    if "db" in g: g.db.close()

def run(sql, *a):
    cur = db().execute(sql, a); db().commit(); return cur

@app.before_request
def csrf():
    session.setdefault("csrf", secrets.token_hex(16))
    if request.method == "POST" and not hmac.compare_digest(request.form.get("csrf", "").encode(), session["csrf"].encode()):
        abort(400)

@app.context_processor
def ctx(): return dict(co=CO, csrf=session.get("csrf"))

def member(f):
    @wraps(f)
    def w(*a, **k):
        u = run("SELECT * FROM users WHERE id=?", session.get("uid")).fetchone()
        if not u: return redirect(url_for("login"))
        if not u["accepted"] and request.endpoint != "basics": return redirect(url_for("basics"))
        return f(*a, **k)
    return w

def admin_only(f):
    @wraps(f)
    def w(*a, **k):
        return f(*a, **k) if session.get("admin") else redirect(url_for("admin_login"))
    return w

def page(body, **k):
    return render_template_string('{% extends "base.html" %}{% block b %}' + body + '{% endblock %}', **k)

BASE = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{{co.name}}</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Manrope:wght@400;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#0A1830;--panel:#11254A;--gold:#EAD07A;--ivory:#EAD07A;--up:#EAD07A;--down:#D4AF37}
*{box-sizing:border-box}body{margin:0;background:var(--ink);color:var(--ivory);font:16px/1.65 Manrope,sans-serif}
canvas{position:fixed;inset:0;width:100%;height:100%;z-index:-1;opacity:.22}
h1,h2,h3{font-family:Cinzel,serif;line-height:1.25}h1{font-size:clamp(2rem,6vw,4rem);margin:.3em 0}
a{color:var(--gold)}nav{display:flex;flex-wrap:wrap;gap:18px;padding:14px 5%;border-bottom:1px solid var(--gold);background:var(--ink)}
nav b{font-family:Cinzel;color:var(--gold);margin-right:auto}main{max-width:1080px;margin:auto;padding:28px 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
.card{background:var(--panel);border:1px solid #D4AF3766;border-radius:120px 120px 8px 8px/28px 28px 8px 8px;padding:26px 22px;transition:transform .15s,border-color .2s}
.card:hover{border-color:var(--gold)}
input,select{width:100%;padding:11px;margin:6px 0;border-radius:6px;border:1px solid #D4AF3788;background:#0A1830;color:var(--ivory)}
input[type=checkbox]{width:auto}
button,.btn{background:linear-gradient(100deg,#D4AF37,#EAD07A,#D4AF37);background-size:200%;color:#1a1400;border:0;border-radius:6px;padding:11px 22px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block;transition:background-position .5s}
button:hover,.btn:hover{background-position:100%}.form{max-width:420px;margin:auto}
.tick{overflow:hidden;white-space:nowrap;color:var(--gold);border-block:1px solid #D4AF3755;padding:8px 0}
.tick div{display:inline-block;animation:run 25s linear infinite}@keyframes run{to{transform:translateX(-50%)}}
.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse}td,th{padding:9px;border-bottom:1px solid #ffffff22;text-align:left;white-space:nowrap}
.up{color:var(--up)}.down{color:var(--down)}.rise{animation:rise .7s ease both}@keyframes rise{from{opacity:0;transform:translateY(24px)}}
footer{padding:24px 5%;border-top:1px solid #D4AF3755;font-size:13px}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body><canvas id="c"></canvas>
<nav><b><span class="logo"><img src="/static/logo.png" alt=""><span>RA PINNACLE CAPITAL<small>PVT. LTD.</small></span></span></b>{% if session.uid %}<a href="/">Home</a><a href="/logout">Log out</a>
{% elif session.admin %}<a href="/admin">Clients</a><a href="/logout">Log out</a>{% else %}<a href="/login">Log in</a><a href="/register">Register</a>{% endif %}</nav>
<main class="rise">{% for m in get_flashed_messages() %}<p class="card" role="alert">{{m}}</p>{% endfor %}{% block b %}{% endblock %}</main>
__FOOT__<style>
:root{--navy:#0A1830;--deep:#060D1C;--card2:#11254A;--gold:#D4AF37;--text:#EAF0FA}
.logo{display:inline-flex;align-items:center;gap:8px;background:#F3F4F6;color:#0A1830;padding:6px 12px;border-radius:12px;font:800 14px/1.2 Manrope,sans-serif}
.logo img{height:34px}.logo small{display:block;color:#A8861D;letter-spacing:2px;font-size:10px}
.card{position:relative;overflow:hidden;transition:transform .35s,box-shadow .35s,opacity .7s,translate .7s}
.card:hover{transform:translateY(-8px);box-shadow:0 14px 34px #d4af3740}
.card::after,.btn::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#ffffff33 50%,transparent 65%);translate:-110% 0;transition:translate .7s;pointer-events:none}
.card:hover::after,.btn:hover::after{translate:110% 0}.btn{position:relative;overflow:hidden}
.reveal{opacity:0;translate:0 28px}.reveal.show{opacity:1;translate:0 0}
.ft{background:linear-gradient(#0A1830,#060D1C);color:#9FB0CA;padding:48px 6% 100px;font-size:14px}
.ft .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:32px}
.ft h4{color:var(--gold);letter-spacing:2px;margin-bottom:12px}
.ft a{display:block;color:#9FB0CA;text-decoration:none;padding:4px 0;transition:color .2s,translate .2s}
.ft a:hover{color:var(--gold);translate:5px 0}.ft p{margin:12px 0}.ft .legal{border-top:1px solid #ffffff1f;padding-top:16px;margin-top:28px}
@media(prefers-reduced-motion:reduce){.reveal{opacity:1;translate:none}}
</style>
<script>
(()=>{const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{threshold:.1});
const scan=()=>document.querySelectorAll('.card:not(.reveal)').forEach((e,i)=>{e.classList.add('reveal');e.style.transitionDelay=(i%3)*.08+'s';io.observe(e);
e.addEventListener('transitionend',()=>e.style.transitionDelay='0s',{once:true})});
scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})})();
</script>
<script>
const c=document.getElementById('c'),x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let bars=[],p=.5,o=0;
function add(){const a=p;p=Math.min(.8,Math.max(.25,p+(Math.random()-.5)*.09));bars.push([a,p])}
for(let i=0;i<150;i++)add();
function draw(){c.width=innerWidth;c.height=innerHeight;o+=.3;if(o>=16){o=0;add();bars.shift()}
bars.forEach(([a,b],i)=>{const X=i*16-o,H=c.height;x.fillStyle=b>a?'#EAD07A':'#D4AF37';
x.fillRect(X+4,H*(1-Math.max(a,b))-12,2,H*Math.abs(b-a)+24);x.fillRect(X,H*(1-Math.max(a,b)),10,Math.max(2,H*Math.abs(b-a)))});
if(!still)requestAnimationFrame(draw)}draw();
document.querySelectorAll('.tilt').forEach(e=>{e.onpointermove=v=>{const r=e.getBoundingClientRect();
if(!still)e.style.transform=`perspective(700px) rotateY(${(v.clientX-r.left)/r.width*8-4}deg) rotateX(${4-(v.clientY-r.top)/r.height*8}deg)`};
e.onpointerleave=()=>e.style.transform=''});
</script><script src="/static/fx.js?v=3" defer></script><script src="/static/reports.js?v=3" defer></script></body></html>"""
BASE_FOOT = """<footer class="ft"><div class="cols">
<div><span class="logo"><img src="/static/logo.png" alt=""><span>RA PINNACLE CAPITAL<small>PVT. LTD.</small></span></span><p>Professional research services across Equity, Derivatives and Commodity markets.</p></div>
<div><h4>QUICK LINKS</h4><a href="/#about">About</a><a href="/#coverage">Research Services</a><a href="/#blog">Blog & Research Hub</a><a href="/#pricing">Pricing</a><a href="/#payments">Payment Option</a><a href="/info/hyderabad-research-analyst">Hyderabad Research Analyst</a><a href="/info/telangana-advisory">Telangana Advisory</a><a href="/info/research-analyst-india">Research Analyst India</a><a href="/info/verify-internship-certificate">Verify Internship Certificate</a><a href="/info/sitemap">HTML Sitemap</a></div>
<div><h4>CONTACT & OFFICE</h4><p>{{co.support}}<br>{{co.email}}</p><p>{{co.address}}</p><p>CIN: {{co.cin}}<br>SEBI registration: {{co.sebi}}</p></div>
<div><h4>LEGAL</h4><a href="/info/disclosure">Research Analyst Disclosure</a><a href="/info/privacy">Privacy Policy</a><a href="/info/refund">Refund Policy</a><a href="/info/terms">Terms & Conditions</a><a href="/info/disclaimer">Disclaimer</a></div></div>
<p class="legal">Investments in the securities market are subject to market risks. Read all related documents carefully before investing. Registration granted by SEBI and certification from NISM in no way guarantee performance or assure returns.<br>© 2026 {{co.name}}</p></footer>"""
BASE = BASE.replace("__FOOT__", BASE_FOOT)
app.jinja_loader = DictLoader({"base.html": BASE})

TOKEN = '<input type="hidden" name="csrf" value="{{csrf}}">'

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        f = request.form
        name, phone, email, pw = f["name"].strip(), re.sub(r"[ -]", "", f["phone"]), f["email"].strip().lower(), f["password"]
        if not name or not re.fullmatch(r"(\+91)?[6-9]\d{9}", phone) or "@" not in email or len(pw) < 8:
            flash("Enter your name, a valid Indian mobile number, an email and a password of 8+ characters.")
        else:
            try:
                run("INSERT INTO users(name,phone,email,pw,joined) VALUES(?,?,?,?,?)", name, phone, email,
                    generate_password_hash(pw), f"{now():%Y-%m-%d %H:%M}")
                flash("Account created. Log in to continue."); return redirect(url_for("login"))
            except sqlite3.IntegrityError:
                flash("That email is already registered. Log in instead.")
    return page('<form class="card form" method="post"><h2>Create your account</h2>' + TOKEN +
      '<input name="name" placeholder="Full name" required><input name="phone" type="tel" placeholder="Mobile number" required>'
      '<input name="email" type="email" placeholder="Email" required><input name="password" type="password" minlength="8" placeholder="Set a password (8+ characters)" required>'
      '<label><input type="checkbox" required> I agree that my details are stored so the company can contact me.</label><p><button>Register</button></p></form>')

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        u = run("SELECT * FROM users WHERE email=?", request.form["email"].strip().lower()).fetchone()
        if u and check_password_hash(u["pw"], request.form["password"]):
            session.clear(); session["uid"] = u["id"]
            run("UPDATE users SET logins=logins+1,last_login=? WHERE id=?", f"{now():%Y-%m-%d %H:%M}", u["id"])
            return redirect(url_for("home"))
        flash("Email or password is incorrect.")
    return page('<form class="card form" method="post"><h2>Log in</h2>' + TOKEN +
      '<input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password" required>'
      '<p><button>Log in</button></p><a href="/register">New here? Register</a></form>')

@app.route("/logout")
def logout():
    session.clear(); return redirect(url_for("login"))

@app.route("/basics", methods=["GET", "POST"])
@member
def basics():
    if request.method == "POST":
        run("UPDATE users SET accepted=? WHERE id=?", f"{now():%Y-%m-%d %H:%M}", session["uid"])
        return redirect(url_for("home"))
    return page('<h1>Read this before you enter</h1><div class="grid">{% for t,d in basics %}<div class="card"><h3>{{t}}</h3><p>{{d}}</p></div>{% endfor %}</div>'
      '<form method="post">' + TOKEN + '<p><label><input type="checkbox" required> I have read and understood these points.</label></p><button>Enter the website</button></form>', basics=BASICS)

@app.route("/")
@member
def home():
    uid = session["uid"]
    u = run("SELECT name,email,phone FROM users WHERE id=?", uid).fetchone()
    me = dict(u)
    me["pays"] = [list(r) for r in run("SELECT day,amount,note FROM payments WHERE uid=? ORDER BY day DESC", uid)]
    me["trades"] = [list(r) for r in run("SELECT day,instrument,side,qty,entry,exit FROM trades WHERE uid=? ORDER BY day DESC", uid)]
    digits = re.sub(r"\D", "", CO["phone"])
    safe = lambda o: json.dumps(o).replace("<", "\\u003c")
    with open(os.path.join(app.root_path, "site.html"), encoding="utf-8") as f:
        html = f.read()
    me["growth"] = [list(r) for r in run("SELECT substr(joined,1,10), COUNT(*) FROM users GROUP BY 1")]
    html = html.replace("__FOOT__", render_template_string(BASE_FOOT))
    html = html.replace("__CO__", safe(dict(CO, phone=digits if len(digits) == 12 else "")))
    return html.replace("__ME__", safe(me))

@app.route("/info/<slug>")
def info(slug):
    return page('<div class="card"><h2>{{t}}</h2><p>This page is being prepared.</p><p><a href="/">Back to home</a></p></div>', t=slug.replace("-", " ").title())

@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    if request.method == "POST":
        real = os.environ.get("ADMIN_PASSWORD", "")
        if real and hmac.compare_digest(request.form["password"].encode(), real.encode()):
            session.clear(); session["admin"] = True; return redirect(url_for("admin"))
        flash("Wrong password, or ADMIN_PASSWORD is not set on the server.")
    return page('<form class="card form" method="post"><h2>Admin</h2>' + TOKEN + '<input type="password" name="password" required><button>Log in</button></form>')

@app.route("/admin")
@admin_only
def admin():
    q = request.args.get("q", "")
    users = run("SELECT * FROM users WHERE name||phone||email LIKE ? ORDER BY id DESC", f"%{q}%").fetchall()
    return page("""<h2>Clients ({{users|length}})</h2><p><a href="/admin/backup">Download database backup</a></p><div data-growth></div><script>window.GROWTH={{growth|tojson}}</script><form><input name="q" value="{{q}}" placeholder="Search name, mobile or email"></form>
<div class="scroll"><table><tr><th>Name<th>Mobile<th>Email<th>Registered<th>Last login<th>Logins<th>Basics accepted</tr>
{% for u in users %}<tr><td><a href="/admin/client/{{u.id}}">{{u.name}}</a><td>{{u.phone}}<td>{{u.email}}<td>{{u.joined}}<td>{{u.last_login or '-'}}<td>{{u.logins}}<td>{{u.accepted or 'No'}}</tr>{% endfor %}</table></div>""", users=users, q=q, growth=[list(r) for r in run("SELECT substr(joined,1,10), COUNT(*) FROM users GROUP BY 1")])

@app.route("/admin/backup")
@admin_only
def backup():
    db = os.environ.get("DB_PATH", "site.db")
    return send_file(os.path.abspath(db), as_attachment=True, download_name=f"backup-{now():%Y-%m-%d}.db")

@app.route("/admin/client/<int:uid>", methods=["GET", "POST"])
@admin_only
def client(uid):
    u = run("SELECT * FROM users WHERE id=?", uid).fetchone() or abort(404)
    if request.method == "POST":
        f = request.form
        try:
            if f["kind"] == "delete" and f["table"] in ("payments", "trades"):
                run(f"DELETE FROM {f['table']} WHERE id=? AND uid=?", f["id"], uid)
            else:
                day = date.fromisoformat(f["day"]).isoformat()
                if f["kind"] == "payment":
                    run("INSERT INTO payments(uid,day,amount,note) VALUES(?,?,?,?)", uid, day, float(f["amount"]), f["note"])
                else:
                    run("INSERT INTO trades(uid,day,segment,instrument,side,qty,entry,exit) VALUES(?,?,?,?,?,?,?,?)", uid, day,
                        f["segment"], f["instrument"], f["side"], float(f["qty"]), float(f["entry"]), float(f["exit"]) if f["exit"] else None)
        except ValueError:
            flash("Check the date and numbers, then save again.")
        return redirect(request.path)
    pays = run("SELECT * FROM payments WHERE uid=? ORDER BY day DESC", uid).fetchall()
    trades = [dict(t) for t in run("SELECT * FROM trades WHERE uid=? ORDER BY day DESC", uid)]
    months = {}
    blank = lambda: dict(n=0, wins=0, pnl=0, paid=0)
    for p in pays: months.setdefault(p["day"][:7], blank())["paid"] += p["amount"]
    for t in trades:
        t["pnl"] = None if t["exit"] is None else (t["exit"] - t["entry"]) * t["qty"] * (1 if t["side"] == "Buy" else -1)
        if t["pnl"] is not None:
            m = months.setdefault(t["day"][:7], blank()); m["n"] += 1; m["wins"] += t["pnl"] > 0; m["pnl"] += t["pnl"]
    top = max([abs(m["pnl"]) for m in months.values()] or [0]) or 1
    return page("""<h2>{{u.name}}</h2><p>{{u.phone}}, {{u.email}}</p>
<p>Total paid: ₹{{'%.2f'|format(pays|sum(attribute='amount'))}}</p>
<script>window.PNL={{rows|tojson}}</script><div data-daily></div><div data-period></div><h3>Monthly performance</h3><p>Closed trades, grouped by trade date, before charges and taxes.</p><div class="scroll"><table><tr><th>Month<th>Trades<th>Winners<th>Profit / loss<th style="width:35%">Size<th>Paid</tr>
{% for k,m in months|dictsort(reverse=true) %}<tr><td>{{k}}<td>{{m.n}}<td>{{m.wins}}<td class="{{'up' if m.pnl>=0 else 'down'}}">₹{{'%.2f'|format(m.pnl)}}<td><div style="height:10px;width:{{m.pnl|abs/top*100}}%;background:var(--{{'up' if m.pnl>=0 else 'down'}})"></div><td>₹{{'%.2f'|format(m.paid)}}</tr>{% endfor %}</table></div>
<div class="grid"><form class="card" method="post"><h3>Add payment</h3>""" + TOKEN + """<input type="hidden" name="kind" value="payment"><input type="date" name="day" required><input name="amount" type="number" step="any" placeholder="Amount ₹" required><input name="note" placeholder="Mode or reference"><button>Save payment</button></form>
<form class="card" method="post"><h3>Add trade</h3>""" + TOKEN + """<input type="hidden" name="kind" value="trade"><input type="date" name="day" required><select name="segment">{% for s in segs %}<option>{{s[0]}}</option>{% endfor %}</select><input name="instrument" placeholder="Instrument" required><select name="side"><option>Buy</option><option>Sell</option></select><input name="qty" type="number" step="any" placeholder="Quantity (units)" required><input name="entry" type="number" step="any" placeholder="Entry price" required><input name="exit" type="number" step="any" placeholder="Exit price (blank if open)"><button>Save trade</button></form></div>
{% for title,table,rows in [('Payments','payments',pays),('Trades','trades',trades)] %}<h3>{{title}}</h3><div class="scroll"><table>{% for r in rows %}<tr><td>{{r.day}}
{% if table=='payments' %}<td>₹{{r.amount}}<td>{{r.note}}{% else %}<td>{{r.segment}}<td>{{r.instrument}}<td>{{r.side}} {{r.qty}}<td>{{r.entry}} to {{r.exit if r.exit is not none else 'open'}}<td>{{'-' if r.pnl is none else '%.2f'|format(r.pnl)}}{% endif %}
<td><form method="post">""" + TOKEN + """<input type="hidden" name="kind" value="delete"><input type="hidden" name="table" value="{{table}}"><input type="hidden" name="id" value="{{r.id}}"><button>Delete</button></form></tr>{% endfor %}</table></div>{% endfor %}""",
        rows=[[t["day"], t["instrument"], t["side"], t["qty"], t["entry"], t["exit"]] for t in trades], u=u, pays=pays, trades=trades, months=months, top=top, segs=SEGMENTS)

with sqlite3.connect(DB) as con:
    con.executescript(SCHEMA)

if __name__ == "__main__":
    app.run()
