(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))a(o);new MutationObserver(o=>{for(const r of o)if(r.type==="childList")for(const t of r.addedNodes)t.tagName==="LINK"&&t.rel==="modulepreload"&&a(t)}).observe(document,{childList:!0,subtree:!0});function n(o){const r={};return o.integrity&&(r.integrity=o.integrity),o.referrerPolicy&&(r.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?r.credentials="include":o.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function a(o){if(o.ep)return;o.ep=!0;const r=n(o);fetch(o.href,r)}})();const y=[{id:"izuku",name:"Izuku",role:"Full-Stack & Systems Architect",specialty:"TypeScript, Node.js, architecture, debugging"},{id:"mahina",name:"Mahina",role:"UI/UX & Frontend Engineer",specialty:"React, CSS systems, accessibility, design"},{id:"muhan",name:"Muhan",role:"Backend & Database Specialist",specialty:"SQLite, Postgres, APIs, performance"},{id:"plastos",name:"Plastos",role:"CAD & Mechanical Designer",specialty:"FreeCAD, 3D printing, tolerances, enclosures"},{id:"monk",name:"Monk Maecenas",role:"Security & Pentest Auditor",specialty:"AppSec, threat modeling, code auditing"},{id:"prince",name:"Prince Rishad",role:"DevOps & Infrastructure",specialty:"Docker, CI/CD, Linux, deployment"},{id:"turing",name:"Turing Voss",role:"Algorithms & Math Solver",specialty:"Differential equations, optimization, C++"},{id:"sable",name:"Sable Chen",role:"Embedded & Firmware Engineer",specialty:"STM32, ESP32, RTOS, hardware bring-up"},{id:"ada",name:"Ada Vance",role:"Applied ML & RAG Engineer",specialty:"Embeddings, FTS5, LangGraph, evals"},{id:"kael",name:"Kael Vector",role:"Robotics & Control Systems",specialty:"PID tuning, kinematics, ROS 2, mechatronics"}];class v{constructor(s,n){this.baseUrl=s,this.token=n}headers(){const s={"Content-Type":"application/json"};return this.token&&(s.Authorization=`Bearer ${this.token}`),s}async getStatus(){const s=await fetch(`${this.baseUrl}/api/status`,{headers:this.headers()});if(!s.ok)throw new Error(`HTTP ${s.status}`);return(await s.json()).data}async getPersonas(){const s=await fetch(`${this.baseUrl}/api/personas`,{headers:this.headers()});if(!s.ok)throw new Error(`HTTP ${s.status}`);return(await s.json()).data.personas}async getTools(){const s=await fetch(`${this.baseUrl}/api/tools`,{headers:this.headers()});if(!s.ok)throw new Error(`HTTP ${s.status}`);return(await s.json()).data.tools}async getModels(){const s=await fetch(`${this.baseUrl}/api/models`,{headers:this.headers()});if(!s.ok)throw new Error(`HTTP ${s.status}`);return(await s.json()).data.models}async listSessions(){const s=await fetch(`${this.baseUrl}/api/sessions`,{headers:this.headers()});if(!s.ok)throw new Error(`HTTP ${s.status}`);return(await s.json()).data.sessions}async createSession(s,n){var r;const a=await fetch(`${this.baseUrl}/api/sessions`,{method:"POST",headers:this.headers(),body:JSON.stringify({title:s,workdir:n})});if(!a.ok){const t=await a.json().catch(()=>({}));throw new Error(((r=t==null?void 0:t.error)==null?void 0:r.message)||`HTTP ${a.status}`)}return(await a.json()).data.session}async streamChat(s,n,a){const o=await fetch(`${this.baseUrl}/api/sessions/${s}/chat`,{method:"POST",headers:this.headers(),body:JSON.stringify({content:n})});if(!o.ok||!o.body)throw new Error(`HTTP ${o.status}`);const r=o.body.getReader(),t=new TextDecoder;let u="";for(;;){const{value:p,done:m}=await r.read();if(m)break;u+=t.decode(p,{stream:!0});const g=u.split(`
`);u=g.pop()??"";for(const f of g)if(f.startsWith("data: ")){const h=f.slice(6).trim();if(!h||h==="[DONE]")continue;try{a(JSON.parse(h))}catch{}}}}}const e={baseUrl:localStorage.getItem("sword_url")||"http://127.0.0.1:3101",token:localStorage.getItem("sword_token")||"",connected:!1,statusText:"Demo Mode (offline)",serverStatus:null,personas:[...y],selectedPersona:y[0],sessions:[],activeSessionId:"",tools:[],messages:[{role:"assistant",author:"Izuku · SwordCLI",content:"Welcome to SwordCLI Studio. Connect to your local sword-server above (default http://127.0.0.1:3101) with your Bearer token, or test a prompt right here in Demo Mode."}],sending:!1};let d=new v(e.baseUrl,e.token);function c(i){return i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}async function S(){const i=document.getElementById("url-input"),s=document.getElementById("token-input");i&&(e.baseUrl=i.value.trim().replace(/\/$/,"")),s&&(e.token=s.value.trim()),localStorage.setItem("sword_url",e.baseUrl),localStorage.setItem("sword_token",e.token),d=new v(e.baseUrl,e.token);try{const[n,a,o,r]=await Promise.all([d.getStatus(),d.getPersonas(),d.getTools(),d.listSessions()]);e.connected=!0,e.serverStatus=n,e.statusText=`Connected · v${n.version} (${n.counts.tools} tools)`,a.length&&(e.personas=a,e.selectedPersona=a[0]),e.tools=o,e.sessions=r,r.length&&!e.activeSessionId&&(e.activeSessionId=r[0].id)}catch(n){e.connected=!1,e.statusText=`Connection failed: ${n instanceof Error?n.message:String(n)}`}l()}async function b(){if(!e.connected){e.messages.push({role:"assistant",author:"System",content:"Connect to sword-server first to create a persistent session."}),l();return}try{const i=await d.createSession(`${e.selectedPersona.name} Session`,"/home/bayazid/Documents/Characters");e.sessions.unshift(i),e.activeSessionId=i.id,e.messages=[{role:"assistant",author:`${e.selectedPersona.name} · SwordCLI`,content:`Started session "${i.title}" (${i.id}). Ready for your prompt.`}]}catch(i){e.messages.push({role:"assistant",author:"Error",content:`Could not create session: ${i instanceof Error?i.message:String(i)}`})}l()}async function w(){const i=document.getElementById("prompt-input");if(!i||e.sending)return;const s=i.value.trim();if(!s)return;if(i.value="",e.messages.push({role:"user",author:"You",content:s}),e.sending=!0,l(),!e.connected||!e.activeSessionId){e.messages.push({role:"assistant",author:`${e.selectedPersona.name} (Demo)`,content:`[${e.selectedPersona.role}] Received: "${s}".

To run real tools and multi-provider routing, start sword-server (npm run api) and click Connect.`}),e.sending=!1,l();return}const n={role:"assistant",author:`${e.selectedPersona.name} · SwordCLI`,content:""};e.messages.push(n),l();try{await d.streamChat(e.activeSessionId,s,a=>{a.type==="token"&&(a.delta||a.content)?(n.content+=a.delta??a.content??"",l()):a.type==="error"&&(n.content+=`
[Error: ${a.error||"unknown"}]`,l())})}catch(a){n.content+=`
[Stream error: ${a instanceof Error?a.message:String(a)}]`}finally{e.sending=!1,l()}}function l(){var a,o,r;const i=document.getElementById("app");if(!i)return;const s=e.connected?"connected":e.statusText.startsWith("Connection failed")?"error":"";i.innerHTML=`
    <header class="topbar">
      <div class="brand">
        <span class="brand-badge">⚔ SwordCLI</span>
        <span>Studio</span>
      </div>
      <div class="connect-bar">
        <input id="url-input" type="text" value="${c(e.baseUrl)}" placeholder="http://127.0.0.1:3101" aria-label="Server URL" />
        <input id="token-input" type="password" value="${c(e.token)}" placeholder="Bearer token" aria-label="Bearer token" />
        <button id="connect-btn" class="primary">Connect</button>
        <span class="status-pill" id="status-pill">
          <span class="dot ${s}"></span>
          <span>${c(e.statusText)}</span>
        </span>
      </div>
    </header>

    <div class="layout">
      <aside class="sidebar">
        <div>
          <div class="section-title">
            <span>Personas (${e.personas.length})</span>
          </div>
          <div class="persona-list">
            ${e.personas.map(t=>`
              <button class="card-btn ${t.id===e.selectedPersona.id?"active":""}" data-persona="${c(t.id)}">
                <span class="title">${c(t.name)}</span>
                <span class="sub">${c(t.role)}</span>
              </button>`).join("")}
          </div>
        </div>

        <div>
          <div class="section-title">
            <span>Sessions (${e.sessions.length})</span>
            <button id="new-session-btn">+ New</button>
          </div>
          <div class="session-list">
            ${e.sessions.length===0?'<div class="sub" style="color:var(--muted);font-size:0.8rem;">No active sessions</div>':e.sessions.map(t=>`
                  <button class="card-btn ${t.id===e.activeSessionId?"active":""}" data-session="${c(t.id)}">
                    <span class="title">${c(t.title||t.id)}</span>
                    <span class="sub">${c(t.workdir)}</span>
                  </button>`).join("")}
          </div>
        </div>
      </aside>

      <main class="main">
        <div class="chat-header">
          <div>
            <strong>${c(e.selectedPersona.name)}</strong>
            <span style="color:var(--muted);font-size:0.85rem;margin-left:8px;">${c(e.selectedPersona.specialty)}</span>
          </div>
          <span class="tag">${e.activeSessionId?`session:${c(e.activeSessionId.slice(0,8))}`:"demo"}</span>
        </div>

        <div class="messages" id="messages">
          ${e.messages.map(t=>`
            <div class="msg ${t.role}">
              <div class="meta">${c(t.author)}</div>
              <div>${c(t.content)}</div>
            </div>`).join("")}
        </div>

        <div class="tools-strip">
          <span>Tools:</span>
          ${e.tools.length?e.tools.slice(0,8).map(t=>`<span class="tag">${c(t.name)}</span>`).join(""):'<span class="tag">read_file</span><span class="tag">edit_file</span><span class="tag">run_command</span><span class="tag">mcp</span>'}
        </div>

        <form class="composer" id="chat-form">
          <input id="prompt-input" type="text" placeholder="Ask ${c(e.selectedPersona.name)} anything..." autocomplete="off" />
          <button type="submit" class="primary" ${e.sending?"disabled":""}>${e.sending?"Sending...":"Send"}</button>
        </form>
      </main>
    </div>
  `,(a=document.getElementById("connect-btn"))==null||a.addEventListener("click",S),(o=document.getElementById("new-session-btn"))==null||o.addEventListener("click",b),(r=document.getElementById("chat-form"))==null||r.addEventListener("submit",t=>{t.preventDefault(),w()}),document.querySelectorAll("[data-persona]").forEach(t=>{t.addEventListener("click",()=>{const u=t.dataset.persona,p=e.personas.find(m=>m.id===u);p&&(e.selectedPersona=p,l())})}),document.querySelectorAll("[data-session]").forEach(t=>{t.addEventListener("click",()=>{e.activeSessionId=t.dataset.session||"",l()})});const n=document.getElementById("messages");n&&(n.scrollTop=n.scrollHeight)}l();
