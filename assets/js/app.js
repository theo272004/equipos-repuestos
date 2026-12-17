// ── Edit Equipment Modal ─────────────────────────────────────────────────
      const editModalBackdrop = document.getElementById("editModalBackdrop");
      const editEquipmentForm = document.getElementById("editEquipmentForm");
      const closeEditModalBtn = document.getElementById("closeEditModal");
      const cancelEditModalBtn = document.getElementById("cancelEditModal");

      function openEditModal() {
        const machine = machines.find(m => m.id === selectedId);
        if (!machine) return;
        const f = editEquipmentForm;
        f.elements.name.value = machine.name ?? "";
        f.elements.model.value = machine.model ?? "";
        f.elements.area.value = machine.area ?? "";
        f.elements.location.value = machine.location ?? "";
        f.elements.status.value = machine.status ?? "Operativo";
        f.elements.criticality.value = machine.criticality ?? "Alta";
        f.elements.manufacturer.value = (machine.technicalData ?? {}).manufacturer ?? "";
        f.elements.brand.value = (machine.technicalData ?? {}).brand ?? "";
        f.elements.serialNumber.value = (machine.technicalData ?? {}).serialNumber ?? "";
        f.elements.year.value = (machine.technicalData ?? {}).year ?? "";
        f.elements["function"].value = (machine.technicalData ?? {}).function ?? "";
        f.elements.description.value = machine.description ?? "";
        f.elements.capacity.value = (machine.technicalData ?? {}).capacity ?? "";
        f.elements.dosingSystem.value = (machine.technicalData ?? {}).dosingSystem ?? "";
        f.elements.manual.value = machine.manual ?? "";
        editModalBackdrop.hidden = false;
        f.elements.name.focus();
      }

      function closeEditModal() {
        editModalBackdrop.hidden = true;
        editEquipmentForm.reset();
      }

      function handleEditSubmit(e) {
        e.preventDefault();
        const machine = machines.find(m => m.id === selectedId);
        if (!machine) return;
        const f = editEquipmentForm;
        machine.name = f.elements.name.value.trim() || machine.name;
        machine.model = f.elements.model.value.trim() || machine.model;
        machine.area = f.elements.area.value.trim() || machine.area;
        machine.location = f.elements.location.value.trim() || machine.location;
        machine.status = f.elements.status.value;
        machine.criticality = f.elements.criticality.value;
        machine.manual = f.elements.manual.value.trim() || machine.manual;
        machine.description = f.elements.description.value.trim() || machine.description;
        if (!machine.technicalData) machine.technicalData = {};
        machine.technicalData.manufacturer = f.elements.manufacturer.value.trim() || machine.technicalData.manufacturer;
        machine.technicalData.brand = f.elements.brand.value.trim() || machine.technicalData.brand;
        machine.technicalData.serialNumber = f.elements.serialNumber.value.trim() || machine.technicalData.serialNumber;
        machine.technicalData.year = f.elements.year.value.trim() || machine.technicalData.year;
        machine.technicalData["function"] = f.elements["function"].value.trim() || machine.technicalData["function"];
        machine.technicalData.capacity = f.elements.capacity.value.trim() || machine.technicalData.capacity;
        machine.technicalData.dosingSystem = f.elements.dosingSystem.value.trim() || machine.technicalData.dosingSystem;

        // Imagen nueva (opcional)
        const imgFile = f.elements.image.files[0];
        if (imgFile) {
          const reader = new FileReader();
          reader.onload = () => {
            machine.image = reader.result;
            renderProfile(machine);
            renderResults();
          };
          reader.readAsDataURL(imgFile);
        }

        // Persistir en localStorage
        const edits = JSON.parse(localStorage.getItem("machineProfileEdits") || "{}");
        edits[machine.id] = {
          name: machine.name, model: machine.model, area: machine.area,
          location: machine.location, status: machine.status, criticality: machine.criticality,
          manual: machine.manual, description: machine.description,
          technicalData: machine.technicalData
        };
        localStorage.setItem("machineProfileEdits", JSON.stringify(edits));

        closeEditModal();
        renderProfile(machine);
        renderResults();
      }

      closeEditModalBtn.addEventListener("click", closeEditModal);
      cancelEditModalBtn.addEventListener("click", closeEditModal);
      editModalBackdrop.addEventListener("click", (e) => { if (e.target === editModalBackdrop) closeEditModal(); });
      editEquipmentForm.addEventListener("submit", handleEditSubmit);
      editMachineBtn.addEventListener("click", openEditModal);

      // Cargar ediciones guardadas al inicio
      (function restoreProfileEdits() {
        const edits = JSON.parse(localStorage.getItem("machineProfileEdits") || "{}");
        for (const [mid, data] of Object.entries(edits)) {
          const machine = machines.find(m => m.id === mid);
          if (!machine) continue;
          if (data.name) machine.name = data.name;
          if (data.model) machine.model = data.model;
          if (data.area) machine.area = data.area;
          if (data.location) machine.location = data.location;
          if (data.status) machine.status = data.status;
          if (data.criticality) machine.criticality = data.criticality;
          if (data.manual) machine.manual = data.manual;
          if (data.description) machine.description = data.description;
          if (data.technicalData) {
            if (!machine.technicalData) machine.technicalData = {};
            Object.assign(machine.technicalData, data.technicalData);
          }
        }
      })();


      // ── Diagnostic Assistant ──────────────────────────────────────────────────
      const assistantPanel = document.getElementById("assistantPanel");
      const assistantMessages = document.getElementById("assistantMessages");
      const assistantInput = document.getElementById("assistantInput");
      const assistantApiSection = document.getElementById("assistantApiSection");
      const assistantApiKeyInput = document.getElementById("assistantApiKeyInput");
      let assistantMachine = null;

      const ASSISTANT_API_KEY = "assistant-anthropic-key";

      function populateMachineSelect(preferredId) {
        const select = document.getElementById("assistantMachineSelect");
        select.innerHTML = machines.map(m =>
          `<option value="${m.id}" ${m.id === preferredId ? "selected" : ""}>${m.model} — ${m.name}</option>`
        ).join("");
      }

      function openAssistant() {
        const preferredId = selectedId ?? machines[0]?.id ?? null;
        populateMachineSelect(preferredId);
        assistantMachine = preferredId ? machines.find(m => m.id === preferredId) ?? null : null;

        const apiKey = localStorage.getItem(ASSISTANT_API_KEY) ?? "";
        assistantApiKeyInput.value = apiKey ? "••••••••••••••" : "";

        if (assistantMessages.children.length === 0) {
          const welcome = `Hola. Selecciona el equipo en el menú de arriba y cuéntame qué problema tienes: puede ser una falla, un ajuste, mantenimiento o cualquier duda técnica.`;
          assistantMessages.innerHTML = `<div class="msg-assistant">${welcome}</div>`;
        }

        assistantPanel.classList.add("is-open");
        document.getElementById("navAssistant")?.classList.add("is-active");
        assistantInput.focus();
      }

      document.getElementById("assistantMachineSelect").addEventListener("change", (e) => {
        assistantMachine = machines.find(m => m.id === e.target.value) ?? null;
        if (assistantMachine) {
          assistantMessages.insertAdjacentHTML("beforeend",
            `<div class="msg-assistant">Cambié el contexto a <strong>${assistantMachine.model} — ${assistantMachine.name}</strong>. ¿Qué necesitas saber?</div>`);
          assistantMessages.scrollTop = assistantMessages.scrollHeight;
        }
      });

      function closeAssistant() {
        assistantPanel.classList.remove("is-open");
        document.getElementById("navAssistant")?.classList.remove("is-active");
      }

      // Palabras genéricas que no deben disparar una coincidencia de falla
      const ASSIST_STOPWORDS = new Set(["maquina","equipo","como","hace","pasa","tiene","esta","sale","problema","falla","ayuda","quiero","necesito","puede","para","con","del","los","las","una","por","que","esto","muy","hay","cual","donde","cuando"]);
      function assistWords(query) {
        return normalize(query).split(/\s+/).filter(w => w.length > 2 && !ASSIST_STOPWORDS.has(w));
      }

      function matchRuleResponse(query, machine) {
        if (!machine?.failureModes?.length) return null;
        const words = assistWords(query);
        if (!words.length) return null;
        let best = null, bestScore = 0;
        for (const f of machine.failureModes) {
          const haystack = normalize([
            f.name,
            ...(Array.isArray(f.symptoms) ? f.symptoms : [f.symptoms]),
            f.probableSystem,
            ...(Array.isArray(f.checks) ? f.checks : [f.checks]),
            f.correction ?? ""
          ].join(" "));
          const hits = words.filter(w => haystack.includes(w)).length;
          const score = hits / words.length;
          if (score > bestScore) { bestScore = score; best = f; }
        }
        // Umbral más alto: evita forzar una falla equivocada por una palabra suelta
        return bestScore >= 0.4 ? best : null;
      }

      // Búsqueda offline (sin IA) en mantenimiento, repuestos y códigos de causa
      function offlineKnowledge(query, machine) {
        const words = assistWords(query);
        if (!words.length) return "";
        const score = (text) => { const h = normalize(text); return words.filter(w => h.includes(w)).length; };
        const maint = (machine.maintenanceTasks ?? [])
          .map(t => ({ t, s: score(`${t.name} ${t.system} ${t.acceptance}`) }))
          .filter(x => x.s > 0).sort((a,b)=>b.s-a.s).slice(0,3);
        const spares = (machine.spareParts ?? [])
          .map(p => ({ p, s: score(`${p.name} ${p.system} ${p.reference ?? ""} ${p.function}`) }))
          .filter(x => x.s > 0).sort((a,b)=>b.s-a.s).slice(0,3);
        let html = "";
        if (maint.length) {
          html += `<div class="diag-symptoms">🛠️ Mantenimiento relacionado:</div><ul>` +
            maint.map(({t}) => `<li><strong>${t.name}</strong> — ${t.frequency} · ${t.acceptance}</li>`).join("") + `</ul>`;
        }
        if (spares.length) {
          html += `<div class="diag-symptoms">📦 Repuestos relacionados:</div><ul>` +
            spares.map(({p}) => `<li><strong>${p.name}</strong>${p.reference && p.reference !== "—" ? ` — ${p.reference}` : ""} · ${p.system}</li>`).join("") + `</ul>`;
        }
        // Códigos de causa (global) — si la query parece un código o contiene palabras de causa
        if (typeof window.searchCausa === "function") {
          const causaHits = window.searchCausa(query).slice(0, 5);
          if (causaHits.length) {
            html += `<div class="diag-symptoms">🏷️ Códigos de causa cercanos:</div><ul>` +
              causaHits.map(c => `<li><strong>${c.code}</strong> — ${c.desc}${c.categoria ? ` <span style="color:var(--muted)">(${c.categoria})</span>` : ""}</li>`).join("") + `</ul>`;
          }
          // Si el equipo tiene causaCod asignado, mostrarlo siempre que haya un hit o si la query menciona "causa"
          const qn = normalize(query);
          if (machine?.causaCod && (qn.includes("causa") || qn.includes(machine.causaCod.toLowerCase()) || causaHits.some(c => c.code === machine.causaCod))) {
            const mc = window.getCausaByCode ? window.getCausaByCode(machine.causaCod) : null;
            if (mc) html += `<div class="diag-symptoms">🔖 Código causa de este equipo:</div><ul><li><strong>${mc.code}</strong> — ${mc.desc} <span style="color:var(--muted)">(${mc.categoria})</span> — ver <code>manuales/_codigos-causa/</code></li></ul>`;
            else html += `<div class="diag-symptoms">🔖 Código causa de este equipo:</div><ul><li><strong>${machine.causaCod}</strong> — ${machine.causaDesc || ""}</li></ul>`;
          }
        }
        return html;
      }

      function buildMachineContext(machine) {
        const specs = machine.technicalData
          ? Object.entries(machine.technicalData).map(([k,v]) => `${k}: ${v}`).join("\n")
          : "";
        const failures = (machine.failureModes ?? []).map(f =>
          `• ${f.name} (${f.probableSystem}): síntomas: ${[].concat(f.symptoms).join(", ")}. Verificar: ${[].concat(f.checks).join(", ")}. Corrección: ${f.correction ?? "ver manual"}`
        ).join("\n");
        const tasks = (machine.maintenanceTasks ?? []).map(t =>
          `• ${t.name} — ${t.frequency} — ${t.acceptance}`
        ).join("\n");
        const guideIndex = buildGuideSearchIndex(machine);
        const guideContext = guideIndex.map(s => {
          const pagesNote = s.pages.length ? ` [manual pág. ${s.pages.join(", ")}]` : "";
          return `[${s.groupTitle} › ${s.sectionTitle}${pagesNote}]\n${s.plainText.slice(0, 600)}`;
        }).join("\n\n");
        return `=== ${machine.name} (${machine.model}) ===\n\nEspecificaciones:\n${specs}\n\nFallas conocidas:\n${failures}\n\nMantenimiento:\n${tasks}\n\nGuía técnica:\n${guideContext}`;
      }

      async function callAnthropicAI(userMessage, machine) {
        const apiKey = localStorage.getItem(ASSISTANT_API_KEY);
        if (!apiKey) return null;
        const systemPrompt = `Eres un técnico especialista en mantenimiento industrial. Respondes en español con precisión técnica absoluta. Tu respuesta debe permitir que cualquier persona — incluso sin experiencia previa — pueda resolver el problema paso a paso sin tener que consultar el manual.

REGLAS OBLIGATORIAS:
1. Responde SIEMPRE con pasos numerados (no bullets, no párrafos genéricos).
2. Cada paso debe incluir: (a) dónde exactamente localizar el componente, (b) cómo realizar la verificación o acción, (c) el valor o estado esperado con unidades exactas, (d) qué herramienta usar, (e) qué hacer si el valor está fuera de rango.
3. PROHIBIDO usar lenguaje vago: jamás escribas "verificar que esté bien", "comprobar el sistema", "revisar el componente". En su lugar: "mide con calibrador vernier la holgura entre X y Y — debe estar entre 1.8 y 2.5 mm".
4. Si el contexto técnico incluye páginas del manual, cítalas: "ver pág. 45".
5. Si el tema está en la guía técnica, menciona la sección: [Grupo › Sección].
6. Termina con una línea "Si el problema persiste:" con el siguiente paso de escalación.

CONTEXTO TÉCNICO DEL EQUIPO:
${buildMachineContext(machine)}`;
        try {
          const res = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
              "x-api-key": apiKey,
              "anthropic-version": "2023-06-01",
              "content-type": "application/json",
              "anthropic-dangerous-allow-browser": "true"
            },
            body: JSON.stringify({
              model: "claude-haiku-4-5-20251001",
              max_tokens: 1100,
              system: systemPrompt,
              messages: [{ role: "user", content: userMessage }]
            })
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            return `Error de IA: ${err.error?.message ?? `HTTP ${res.status}`}. Revisa la API key en ⚙.`;
          }
          const data = await res.json();
          return data.content?.[0]?.text ?? null;
        } catch (e) {
          return `No se pudo conectar con la IA: ${e.message}`;
        }
      }

      function ruleResponseHtml(f, machine) {
        const symptoms = [].concat(f.symptoms).join(" · ");
        const stepsHtml = (f.steps ?? []).map((s, i) => {
          const specLine = s.spec ? `<div class="diag-step-spec">📏 <strong>Especificación:</strong> ${s.spec}</div>` : "";
          const toolLine = s.tool ? `<div class="diag-step-tool">🔧 <strong>Herramienta:</strong> ${s.tool}</div>` : "";
          const failLine = s.ifFail ? `<div class="diag-step-fail">⚠️ <strong>Si está fuera de rango:</strong> ${s.ifFail}</div>` : "";
          const fig = machine ? getStepFigure(machine, f.name, s.title) : null;
          const imgHtml = fig
            ? `<div class="diag-step-img" data-lightbox-src="${fig.src}" data-lightbox-caption="Manual pág. ${fig.page} · ${fig.title}">
                <img src="${fig.src}" alt="${fig.alt}" loading="lazy" onerror="this.closest('.diag-step-img').hidden=true">
                <span class="diag-step-img-caption">📷 Manual pág. ${fig.page} · ${fig.title}</span>
               </div>`
            : "";
          return `<li class="diag-step">
            <div class="diag-step-num">${i + 1}</div>
            <div class="diag-step-body">
              <div class="diag-step-title">${s.title}</div>
              ${s.where ? `<div class="diag-step-where">📍 ${s.where}</div>` : ""}
              <div class="diag-step-how">${s.how}</div>
              ${specLine}${toolLine}${failLine}${imgHtml}
            </div>
          </li>`;
        }).join("");
        const fallbackChecks = (f.steps ?? []).length === 0
          ? `<strong>Qué verificar:</strong><ul>${[].concat(f.checks).map(c => `<li>${c}</li>`).join("")}</ul>${f.correction ? `<strong>Corrección:</strong> ${f.correction}` : ""}`
          : "";
        return `<div class="diag-header"><strong>${f.name}</strong><span class="diag-system-tag">${f.probableSystem}</span></div>
          <div class="diag-symptoms">Síntomas: ${symptoms}</div>
          ${stepsHtml ? `<ol class="diag-steps">${stepsHtml}</ol>` : fallbackChecks}`;
      }

      function formatAiResponse(text) {
        // Inline markup
        let t = text
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.+?)\*/g, "<em>$1</em>");
        // Split into lines, group into numbered list blocks and paragraphs
        const lines = t.split("\n");
        const output = [];
        let inOl = false, inUl = false;
        const closeList = () => {
          if (inOl) { output.push("</ol>"); inOl = false; }
          if (inUl) { output.push("</ul>"); inUl = false; }
        };
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) { closeList(); continue; }
          const olMatch = line.match(/^(\d+)\.\s+([\s\S]+)/);
          const ulMatch = line.match(/^[-•]\s+([\s\S]+)/);
          if (olMatch) {
            if (!inOl) { closeList(); output.push('<ol class="ai-steps">'); inOl = true; }
            output.push(`<li>${olMatch[2]}</li>`);
          } else if (ulMatch) {
            if (!inUl) { closeList(); output.push('<ul class="ai-list">'); inUl = true; }
            output.push(`<li>${ulMatch[1]}</li>`);
          } else {
            closeList();
            const isLabel = /^(Si el problema persiste|Nota:|Advertencia:|Precaución:)/i.test(line);
            output.push(isLabel ? `<p class="ai-escalation">${line}</p>` : `<p>${line}</p>`);
          }
        }
        closeList();
        return output.join("");
      }

      function buildGuideSearchIndex(machine) {
        const groups = GUIDE_GROUPS[machine.id];
        if (!groups) return [];
        const edits = loadMachineEdits();
        const sectionMap = Object.fromEntries((machine.guideSections ?? []).map(s => [s.id, s]));
        const index = [];
        for (const group of groups) {
          for (const id of group.ids) {
            const section = sectionMap[id];
            if (!section) continue;
            const rawContent = edits[machine.id]?.[section.id] ?? section.content ?? "";
            const plainText = rawContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
            const pageRegex = /p[aá]g(?:ina)?\.?\s*(\d+(?:[-–]\d+)?)/gi;
            const pages = [];
            let pm;
            while ((pm = pageRegex.exec(plainText)) !== null) pages.push(pm[1]);
            index.push({
              sectionId: section.id,
              groupTitle: group.title,
              sectionTitle: section.title,
              text: normalize(plainText + " " + section.title + " " + group.title),
              pages: [...new Set(pages)],
              plainText
            });
          }
        }
        return index;
      }

      function findRelevantGuideSections(query, machine) {
        const index = buildGuideSearchIndex(machine);
        if (!index.length) return [];
        const words = normalize(query).split(/\s+/).filter(w => w.length > 2);
        if (!words.length) return [];
        const scored = index
          .map(entry => ({ ...entry, score: words.filter(w => entry.text.includes(w)).length / words.length }))
          .filter(e => e.score > 0);
        scored.sort((a, b) => b.score - a.score);
        return scored.slice(0, 3);
      }

      function renderGuideLinkChips(sections, machineId) {
        if (!sections.length) return "";
        const chips = sections.map(s => {
          const pagesLabel = s.pages.length ? ` · pág. ${s.pages.slice(0,2).join(", ")}` : "";
          return `<button class="guide-ref-chip" type="button" data-guide-nav="${machineId}::${s.sectionId}" title="${s.groupTitle} — ${s.sectionTitle}">${s.sectionTitle}${pagesLabel}</button>`;
        }).join("");
        return `<div class="assistant-guide-refs"><span class="guide-ref-label">📖 En la guía:</span>${chips}</div>`;
      }

      function navigateToGuideSection(machineId, sectionId) {
        const needsOpen = selectedId !== machineId;
        if (needsOpen) openDetail(machineId);
        const doScroll = () => {
          const docTab = guideTabs.querySelector('[data-profile-tab="documents"]') || guideTabs.querySelector('[data-profile-tab="summary"]');
          if (docTab && !docTab.classList.contains("is-active")) docTab.click();
        };
        if (needsOpen) setTimeout(doScroll, 180); else doScroll();
      }

      assistantMessages.addEventListener("click", e => {
        const chip = e.target.closest("[data-guide-nav]");
        if (!chip) return;
        const [navMachineId, sectionId] = chip.dataset.guideNav.split("::");
        navigateToGuideSection(navMachineId, sectionId);
      });

      async function sendAssistantMessage() {
        const query = assistantInput.value.trim();
        if (!query) return;
        assistantInput.value = "";

        assistantMessages.insertAdjacentHTML("beforeend", `<div class="msg-user">${query}</div>`);
        assistantMessages.insertAdjacentHTML("beforeend", `<div class="msg-typing" id="aTyping"><span></span><span></span><span></span></div>`);
        assistantMessages.scrollTop = assistantMessages.scrollHeight;

        let responseHtml = "";
        const ruleMatch = matchRuleResponse(query, assistantMachine);

        if (ruleMatch) {
          responseHtml = ruleResponseHtml(ruleMatch, assistantMachine);
          const apiKey = localStorage.getItem(ASSISTANT_API_KEY);
          if (apiKey && assistantMachine) {
            const aiText = await callAnthropicAI(query, assistantMachine);
            if (aiText) responseHtml = formatAiResponse(aiText);
          }
        } else if (assistantMachine) {
          const apiKey = localStorage.getItem(ASSISTANT_API_KEY);
          if (apiKey) {
            const aiText = await callAnthropicAI(query, assistantMachine);
            responseHtml = aiText
              ? formatAiResponse(aiText)
              : `<p>La IA no devolvió respuesta. Intenta de nuevo o describe el síntoma con más detalle.</p>`;
          } else {
            const offline = offlineKnowledge(query, assistantMachine);
            const guideRefs = findRelevantGuideSections(query, assistantMachine);
            if (offline) {
              responseHtml = `<p>Esto encontré en la ficha del equipo (sin IA):</p>${offline}<p style="color:var(--muted);font-size:0.85rem">Para un diagnóstico paso a paso por IA, configura tu API key en ⚙ (usa claude-haiku).</p>`;
            } else if (guideRefs.length) {
              responseHtml = `<p>No tengo una respuesta directa para eso, pero estas secciones de la guía pueden ayudarte 👇</p>`;
            } else {
              responseHtml = `<p>No encontré información sobre eso en la ficha. Prueba describiendo el síntoma, el sistema (vacío, dosificación, cierre…) o el repuesto. Para respuestas paso a paso por IA, configura tu API key en ⚙.</p>`;
            }
          }
        } else {
          responseHtml = "<p>Selecciona un equipo en el menú de arriba para que pueda ayudarte con diagnósticos específicos.</p>";
        }

        // Append guide section chips if the machine has a guide index
        if (assistantMachine) {
          const guideRefs = findRelevantGuideSections(query, assistantMachine);
          responseHtml += renderGuideLinkChips(guideRefs, assistantMachine.id);
        }

        document.getElementById("aTyping")?.remove();
        assistantMessages.insertAdjacentHTML("beforeend", `<div class="msg-assistant">${responseHtml}</div>`);
        assistantMessages.scrollTop = assistantMessages.scrollHeight;
      }

      // ── Image lightbox ────────────────────────────────────────────────────────
      const imgLightbox = document.getElementById("imgLightbox");
      const lightboxImg = document.getElementById("lightboxImg");
      const lightboxCaption = document.getElementById("lightboxCaption");
      function openLightbox(src, caption) {
        lightboxImg.src = src;
        lightboxCaption.textContent = caption ?? "";
        imgLightbox.hidden = false;
        document.body.style.overflow = "hidden";
      }
      function closeLightbox() {
        imgLightbox.hidden = true;
        document.body.style.overflow = "";
        lightboxImg.src = "";
      }
      document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
      document.getElementById("lightboxBackdrop").addEventListener("click", closeLightbox);
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !imgLightbox.hidden) closeLightbox(); });
      // Delegate clicks on thumbnails in the assistant messages
      assistantMessages.addEventListener("click", e => {
        const thumb = e.target.closest("[data-lightbox-src]");
        if (thumb) openLightbox(thumb.dataset.lightboxSrc, thumb.dataset.lightboxCaption);
      });

      // El botón del menú abre y cierra. Antes solo abría, así que volver a
      // pulsarlo no escondía el panel.
      document.getElementById("navAssistant")?.addEventListener("click", () => {
        if (assistantPanel.classList.contains("is-open")) closeAssistant();
        else openAssistant();
      });
      document.getElementById("closeAssistantBtn").addEventListener("click", closeAssistant);
      document.getElementById("assistantSendBtn").addEventListener("click", sendAssistantMessage);
      assistantInput.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sendAssistantMessage(); } });
      document.getElementById("assistantSettingsBtn").addEventListener("click", () => {
        assistantApiSection.classList.toggle("visible");
      });
      document.getElementById("assistantSaveApiBtn").addEventListener("click", () => {
        const val = assistantApiKeyInput.value.trim();
        if (val && !val.startsWith("•")) {
          localStorage.setItem(ASSISTANT_API_KEY, val);
          assistantApiKeyInput.value = "••••••••••••••";
          assistantApiSection.classList.remove("visible");
          assistantMessages.insertAdjacentHTML("beforeend", `<div class="msg-assistant">✓ API key guardada. Ahora puedo responder preguntas libres usando IA.</div>`);
        }
      });

      // Filtros de la portada de Equipos (renderHome se llama bajo demanda al abrir Equipos)
      const homeFiltro = { sede: "", tipo: "", completa: false, limite: 40 };

      // ── State restore ─────────────────────────────────────────────────────────
      const restoredState = loadUiState();
      if (typeof restoredState.currentQuery === "string") {
        currentQuery = restoredState.currentQuery;
      }
      if (typeof restoredState.selectedId === "string") {
        selectedId = restoredState.selectedId;
      }
      homeSearch.value = currentQuery;
      resultsSearch.value = currentQuery;

      // Enlace directo a una vista: index.html?v=hoy | pendientes | registro | plan…
      // Lo usan tareas.html, turnos.html, el formulario de turno y los enlaces
      // que manda el bot de Telegram. shell.js sabe abrir cada vista por su nombre.
      const pedido = new URLSearchParams(window.location.search);
      const eqPedido = pedido.get("eq");
      const tabPedido = pedido.get("tab");
      const vistaPedida = pedido.get("v");
      const ultima = restoredState.activeView;

      if (eqPedido && machines.some((machine) => machine.id === eqPedido)) {
        openDetail(eqPedido);
        if (tabPedido) {
          requestAnimationFrame(() => {
            const tabBtn = guideTabs.querySelector(`[data-profile-tab="${tabPedido}"]`);
            if (tabBtn) tabBtn.click();
          });
        }
      } else if (vistaPedida && window.SHELL && window.SHELL.puedeAbrir(vistaPedida, pedido)) {
        window.SHELL.abrirDesdeUrl(pedido);
      } else if (ultima === "detail" && selectedId && machines.some((machine) => machine.id === selectedId)) {
        openDetail(selectedId);
      } else if (ultima === "results" && currentQuery) {
        goResults({ keepSelection: true });
      } else if (ultima && window.SHELL && window.SHELL.puedeAbrir(ultima)) {
        window.SHELL.ir(ultima, { reemplazar: true });
      } else if (window.SHELL) {
        // Sin estado previo se abre el Inicio: así va el día en planta.
        window.SHELL.ir("hoy", { reemplazar: true });
      } else {
        goHome();
      }

      // Solo renderizar el catálogo completo de Equipos si esa vista está activa
      if (document.getElementById("homeView")?.classList.contains("is-active") && !document.getElementById("homeDash")?.innerHTML) {
        renderHome();
      }

      // ── Panel de inicio ─────────────────────────────────────────────────────
      // La portada sigue siendo el buscador, pero debajo enseña de un vistazo
      // cómo va el registro: cuántos equipos hay, cuáles tienen ficha completa y
      // cuáles solo la básica, qué falta por documentar y qué trabajo está
      // abierto ahora mismo. Todo lleva a algún sitio: nada es decorativo.

      function homeResumen() {
        const total = machines.length;
        const completas = machines.filter((m) => !m.fromRegistry);
        const conManual = machines.filter((m) => (m.documents ?? []).some((d) => d.file));
        const conPlan = PLAN_EQUIPOS.filter((e) => e.r.length);
        const lineas = conPlan.reduce((n, e) => n + e.r.length, 0);
        const retrasados = conPlan.reduce((n, e) => n + e.r.filter((r) => (r.xls || {}).st === "RETRASADO").length, 0);
        const sinStock = conPlan.reduce((n, e) => n + e.r.filter((r) => {
          const v = datosRep[datoClave(e, r)];
          return Number(v && v.exist !== undefined ? v.exist : r.e) === 0;
        }).length, 0);
        const sinCodigo = conPlan.reduce((n, e) => n + e.r.filter((r) => !repCodigo(e, r)).length, 0);
        const tareasAbiertas = tasks.filter((t) => (t.status || "pendiente") !== "hecha").length;
        const inspAbiertas = inspecciones.filter((i) => (i.estado || "abierta") !== "cerrada").length;
        const piezasMarcadas = inspecciones
          .filter((i) => (i.estado || "abierta") !== "cerrada")
          .reduce((n, i) => n + (i.piezas || []).length, 0);
        const cambiosReg = cambiosEventos().length;
        return { total, completas, conManual, conPlan, lineas, retrasados, sinStock, sinCodigo, tareasAbiertas, inspAbiertas, piezasMarcadas, cambiosReg };
      }

      // Qué tiene cada ficha completa, para que se vea de un golpe qué le falta.
      function homeFichaTiene(m) {
        return [
          { k: "Manual", ok: (m.documents ?? []).some((d) => d.file) },
          { k: "Gemelo 3D", ok: !!(m.gemelo || (window.GEMELO_3D && window.GEMELO_3D.hasGemelo3D(m))) },
          { k: "Sistemas", ok: !!(m.systemAtlas || (m.systems ?? []).length) },
          { k: "Repuestos", ok: !!(m.spareParts ?? []).length || !!(equipoDeMachine(m)?.r.length) },
          { k: "Mantenimiento", ok: !!(m.maintenanceTasks ?? []).length },
          { k: "Fallas", ok: !!(m.failureModes ?? []).length || !!m.alarms },
          { k: "Despiece", ok: !!(typeof MACHINE_PARTS !== "undefined" && MACHINE_PARTS[m.id]) || !!(typeof MACHINE_TABLES !== "undefined" && MACHINE_TABLES[m.id]) },
          { k: "Plano", ok: !!(m.schematic || m.schematicIndex) }
        ];
      }

      function homeKpi(n, label, hint, clase, accion, ico) {
        return `<button class="ux-kpi ${clase || ""}" type="button" onclick="${accion || "goResults()"}" title="${planEsc(hint)}">
          <span class="ux-kpi__top"><span class="ux-kpi__label"><span class="ux-kpi__ico">${window.IC ? IC(ico || "equipos") : ""}</span>${label}</span><span class="ux-kpi__go">${window.IC ? IC("flecha", "ic--sm") : ""}</span></span>
          <span class="ux-kpi__n" data-n="${n}">${Number(n).toLocaleString("es-CO")}</span>
          <span class="ux-kpi__foot">${planEsc(hint)}</span>
        </button>`;
      }

      // Portada de Equipos: lo primero es la lista de equipos, con un buscador
      // que filtra al escribir y filtros por sede y tipo. Arriba, las fichas
      // completas con su foto; abajo, cuánto está documentado y qué falta.
      function homeSedeDe(m) {
        const t = normalize(`${m.location} ${m.area}`);
        return /planta 2|via 40|sede 2/.test(t) ? "Planta 2" : /sede 4/.test(t) ? "Sede 4" : "";
      }
      function homeTipoDe(m) {
        const t = normalize(m.area);
        return /tipo proceso/.test(t) ? "Proceso" : /tipo auxiliar/.test(t) ? "Auxiliar" : !m.fromRegistry ? "Proceso" : "";
      }
      function homeCodigoDe(m) { const c = /(\d{6,})/.exec(m.current || ""); return c ? c[1] : ""; }

      function homeFiltrados() {
        return getFilteredMachines().filter((m) =>
          (!homeFiltro.sede || homeSedeDe(m) === homeFiltro.sede) &&
          (!homeFiltro.tipo || homeTipoDe(m) === homeFiltro.tipo) &&
          (!homeFiltro.completa || !m.fromRegistry));
      }

      let homeSeleccionadoId = null;
      let homePreviewTab = "detalles";

      function homeRepuestosDe(m) {
        if (!m) return [];
        if (Array.isArray(m.spareParts) && m.spareParts.length) {
          return m.spareParts.map((r) => ({
            desc: r.name || r.description || r.d || "Repuesto",
            cod: r.partNumber || r.code || r.cod || "",
            stock: r.stock !== undefined ? r.stock : (r.exist !== undefined ? r.exist : (r.e !== undefined ? r.e : 0)),
            ubic: r.location || r.u || ""
          }));
        }
        const eq = (typeof equipoDeMachine === "function" ? equipoDeMachine(m) : null) ||
          (typeof PLAN_EQUIPOS !== "undefined" ? PLAN_EQUIPOS.find((e) => e.id === m.id || e.c === m.equipoCod || e.n === m.name) : null);
        if (eq && Array.isArray(eq.r) && eq.r.length) {
          return eq.r.map((r) => {
            const v = (typeof datosRep !== "undefined" && typeof datoClave === "function") ? datosRep[datoClave(eq, r)] : null;
            const stock = Number(v && v.exist !== undefined ? v.exist : (r.e !== undefined ? r.e : 0));
            return {
              desc: r.d || "Repuesto",
              cod: (typeof repCodigo === "function" ? repCodigo(eq, r) : r.cod) || r.cod || "",
              stock: stock,
              ubic: r.u || ""
            };
          });
        }
        return [];
      }

      // Solo el fabricante que está escrito en la ficha. Antes se adivinaba por el nombre
      // y un detector de metal "NJP-1200" salía como Canaan o un chiller "Integra" como Marchesini.
      function homeFabricanteDe(m) {
        if (!m) return "Por registrar";
        return (m.technicalData && (m.technicalData.manufacturer || m.technicalData.brand)) || m.manufacturer || "Por registrar";
      }

      function homeSeleccionar(id) {
        openDetail(id);
      }
      window.homeSeleccionar = homeSeleccionar;

      function homeSetPreviewTab(tab) {
        homePreviewTab = tab;
        const m = machines.find((x) => x.id === homeSeleccionadoId);
        const prev = document.getElementById("homePreview");
        if (prev && m) {
          prev.innerHTML = renderHomePreviewHtml(m);
        }
      }
      window.homeSetPreviewTab = homeSetPreviewTab;

      function renderHomePreviewHtml(m) {
        if (!m) return "";
        const ic = (n, c) => (window.IC ? IC(n, c) : "");
        const cod = homeCodigoDe(m) || m.equipoCod || "";
        const sede = homeSedeDe(m);
        const tipo = homeTipoDe(m);
        const fab = homeFabricanteDe(m);
        const reps = homeRepuestosDe(m);
        const isCompleta = !m.fromRegistry;
        const desc = m.description || m.notes || (m.technicalData && m.technicalData.function) || "Equipo registrado en el sistema de mantenimiento de planta.";
        const crit = m.criticality || "Por registrar";
        const est = m.status || "Por registrar";
        const ubic = m.location || sede || "Planta";
        const area = m.area || "General";

        return `
          <div class="eq-prev-card" data-preview-id="${planEsc(m.id)}">
            <div class="eq-prev-card__head">
              <span class="eq-prev-card__title">${ic("equipos")} Información del equipo</span>
              <button class="ux-btn ux-btn--sm" type="button" onclick="openDetail('${planEsc(m.id)}')">
                Ver ficha ${ic("der", "ic--sm")}
              </button>
            </div>

            <div class="eq-prev-card__tabs" role="tablist">
              <button type="button" role="tab" class="eq-prev-card__tab ${homePreviewTab === "detalles" ? "is-active" : ""}" onclick="homeSetPreviewTab('detalles')">Detalles</button>
              <button type="button" role="tab" class="eq-prev-card__tab ${homePreviewTab === "repuestos" ? "is-active" : ""}" onclick="homeSetPreviewTab('repuestos')">Repuestos (${reps.length})</button>
            </div>

            <div class="eq-prev-card__body">
              ${homePreviewTab === "detalles" ? `
                <div class="eq-prev__media">
                  ${m.image ? `<img src="${planEsc(m.image)}" alt="${planEsc(m.name)}" loading="lazy">` : `
                    <div class="eq-prev__placeholder">
                      ${ic("equipos")}
                      <span class="eq-prev__ph-tag">Foto por registrar</span>
                    </div>`}
                </div>

                <div class="eq-prev__overview">
                  <h3 class="eq-prev__name">${planEsc(m.model || m.name)}</h3>
                  <div class="eq-prev__badges">
                    ${sede ? `<span class="eq-prev__badge">${planEsc(sede)}</span>` : ""}
                    ${tipo ? `<span class="eq-prev__badge">${planEsc(tipo)}</span>` : ""}
                    <span class="eq-prev__badge ${isCompleta ? "eq-prev__badge--completa" : "eq-prev__badge--basica"}">
                      ${isCompleta ? "<i></i>Ficha completa" : "Ficha básica"}
                    </span>
                  </div>
                  <p class="eq-prev__desc">${planEsc(desc)}</p>
                </div>

                <div class="eq-prev__grid">
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Fabricante</span>
                    <span class="eq-prev__cell-val" title="${planEsc(fab)}">${planEsc(fab)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Modelo</span>
                    <span class="eq-prev__cell-val" title="${planEsc(m.model || m.name)}">${planEsc(m.model || m.name)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Código / Placa</span>
                    <span class="eq-prev__cell-val">${cod ? `<code>${planEsc(cod)}</code>` : "—"}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Ubicación</span>
                    <span class="eq-prev__cell-val" title="${planEsc(ubic)}">${planEsc(ubic)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Área</span>
                    <span class="eq-prev__cell-val" title="${planEsc(area)}">${planEsc(area)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Criticidad</span>
                    <span class="eq-prev__cell-val">${planEsc(crit)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Estado</span>
                    <span class="eq-prev__cell-val">${planEsc(est)}</span>
                  </div>
                  <div class="eq-prev__cell">
                    <span class="eq-prev__cell-label">Repuestos</span>
                    <span class="eq-prev__cell-val">${reps.length} en plan</span>
                  </div>
                </div>
              ` : `
                <div class="eq-prev__repuestos-list">
                  ${reps.length ? reps.slice(0, 8).map((r) => `
                    <div class="eq-prev__repuesto-item">
                      <div class="eq-prev__repuesto-desc">
                        <b title="${planEsc(r.desc)}">${planEsc(r.desc)}</b>
                        ${r.cod ? `<small>Cód: ${planEsc(r.cod)}${r.ubic ? ` · ${planEsc(r.ubic)}` : ""}</small>` : ""}
                      </div>
                      <span class="eq-prev__repuesto-stock ${Number(r.stock) > 0 ? "is-ok" : "is-zero"}">
                        ${Number(r.stock) > 0 ? `${r.stock} disp.` : "Sin stock"}
                      </span>
                    </div>
                  `).join("") : `<div class="eq-prev__empty-reps"><p>No hay repuestos registrados en el plan para este equipo.</p></div>`}
                  ${reps.length > 8 ? `<p class="eq-prev__more-reps">Mostrando 8 de ${reps.length} repuestos</p>` : ""}
                </div>
              `}
            </div>

            <div class="eq-prev-card__foot">
              <button class="ux-btn ux-btn--primary ux-btn--block" type="button" onclick="openDetail('${planEsc(m.id)}')">
                Abrir ficha técnica completa
              </button>
              ${reps.length ? `<button class="ux-btn ux-btn--block" type="button" onclick="goPlan('${planEsc(m.model || m.name)}')">
                Ver repuestos en el Plan
              </button>` : ""}
            </div>
          </div>
        `;
      }

      function planEsc(v) {
        return String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      }

      function renderHomeLista() {
        const box = document.getElementById("homeLista");
        if (!box) return;
        const lista = homeFiltrados().sort((a, b) => (a.fromRegistry ? 1 : 0) - (b.fromRegistry ? 1 : 0));
        const ver = Number.isFinite(homeFiltro.limite) ? lista.slice(0, homeFiltro.limite) : lista;
        const ic = (n, c) => (window.IC ? IC(n, c) : "");
        const cuenta = document.getElementById("homeCuenta");
        if (cuenta) cuenta.textContent = `${lista.length} ${lista.length === 1 ? "equipo" : "equipos"}`;
        const planHits = currentQuery ? planCountFor(currentQuery) : 0;

        box.innerHTML = `
          ${planHits ? `<button class="eq-plan" type="button" data-q="${planEsc(currentQuery)}" onclick="goPlan(this.dataset.q)">${ic("plan")}<span><b>${planHits}</b> ${planHits === 1 ? "línea" : "líneas"} del plan de mantenimiento ${planHits === 1 ? "coincide" : "coinciden"} con «${planEsc(currentQuery)}»</span>${ic("der", "ic--sm")}</button>` : ""}
          ${ver.length ? `
            <div class="eq-lista" role="list">
              ${ver.map((m) => {
                const cod = homeCodigoDe(m) || m.equipoCod || "";
                const sede = homeSedeDe(m);
                const tipo = homeTipoDe(m);
                const isCompleta = !m.fromRegistry;
                const descSecundaria = m.name !== m.model ? m.name : (m.area || "");
                const subtitulo = [cod ? `Cód: ${cod}` : "", descSecundaria].filter(Boolean).join(" · ");
                const z = window.ZONAS_MTTO ? window.ZONAS_MTTO.analizarEquipo(m) : null;
                const ePlan = typeof equipoDeMachine === "function" ? equipoDeMachine(m) : null;
                const sinStockEq = (ePlan && Array.isArray(ePlan.r)) ? ePlan.r.filter((r) => r.cod && Number(r.e) === 0).length : 0;
                const zBadge = z && z.resumen.conPendiente > 0
                  ? `<span class="eq-mbadge eq-mbadge--warn">${z.resumen.conPendiente} zona${z.resumen.conPendiente === 1 ? "" : "s"} por revisar</span>`
                  : (z && z.resumen.atacadas > 0 ? `<span class="eq-mbadge eq-mbadge--ok">${z.resumen.atacadas}/${z.resumen.total} zonas</span>` : "");
                const sBadge = sinStockEq > 0 ? `<span class="eq-mbadge eq-mbadge--bad">${sinStockEq} sin stock</span>` : "";
                return `<button class="eq-fila ${isCompleta ? "is-completa" : ""}" type="button" role="listitem" data-id="${planEsc(m.id)}" onclick="openDetail('${planEsc(m.id)}')">
                  <span class="eq-fila__img">${m.image ? `<img src="${planEsc(m.image)}" alt="" loading="lazy">` : ic("equipos")}</span>
                  <span class="eq-fila__t">
                    <b>${planEsc(m.model || m.name)}</b>
                    <small>${planEsc(subtitulo)}</small>
                    ${(zBadge || sBadge) ? `<span class="eq-fila__mbadges">${zBadge}${sBadge}</span>` : ""}
                  </span>
                  <span class="eq-fila__c">${cod ? `<code>${planEsc(cod)}</code>` : ""}</span>
                  <span class="eq-fila__s">${planEsc([sede, tipo].filter(Boolean).join(" · "))}</span>
                  <span class="eq-fila__f">${isCompleta ? '<i class="is-ok"></i>Ficha completa' : "Básica"}</span>
                  <span class="eq-fila__go" aria-hidden="true">${ic("der", "ic--sm")}</span>
                </button>`;
              }).join("")}
            </div>
            ${lista.length > ver.length ? `<button class="ux-btn ux-btn--block" type="button" onclick="homeVerMas()">Ver los ${lista.length - ver.length} restantes</button>` : ""}
          ` : `<div class="ux-empty"><h4>Ningún equipo coincide</h4><p>Prueba con otro nombre, modelo o código, o quita los filtros.</p></div>`}
        `;
      }
      function homeVerMas() { homeFiltro.limite = Infinity; renderHomeLista(); }
      function homeFiltrar(k, v) {
        if (k === "completa") homeFiltro.completa = !homeFiltro.completa; else homeFiltro[k] = v;
        homeFiltro.limite = Infinity;
        document.querySelectorAll("#homeDash [data-hf]").forEach((b) => {
          const [bk, bv] = b.dataset.hf.split(":");
          b.classList.toggle("is-on", bk === "completa" ? homeFiltro.completa : homeFiltro[bk] === bv);
        });
        renderHomeLista();
      }
      window.homeFiltrar = homeFiltrar;
      window.renderHome = renderHome;
      window.renderHomeLista = renderHomeLista;

      function renderHome() {
        const root = document.getElementById("homeDash");
        if (!root) return;
        const s = homeResumen();
        const ic = (n, c) => (window.IC ? IC(n, c) : "");
        const sub = document.getElementById("homeSub");
        if (sub) sub.textContent = `${s.total} equipos · ${s.completas.length} con ficha completa`;

        const seg = (k, opciones) => `<div class="ux-seg">${opciones.map(([v, t]) => `<button type="button" data-hf="${k}:${v}" class="${homeFiltro[k] === v ? "is-on" : ""}" onclick="homeFiltrar('${k}', '${v}')">${t}</button>`).join("")}</div>`;
        const zPlanta = window.ZONAS_MTTO && typeof window.ZONAS_MTTO.resumenPlanta === "function" ? window.ZONAS_MTTO.resumenPlanta() : null;
        const abRes = window.ABASTECIMIENTO && typeof window.ABASTECIMIENTO.resumen === "function" ? window.ABASTECIMIENTO.resumen() : null;

        root.innerHTML = `
          ${(zPlanta || abRes) ? `
            <div class="eq-unif-strip">
              ${zPlanta ? `<button type="button" class="eq-unif-btn is-warn" onclick="window.goZonas?.()"><strong>${zPlanta.equiposConPendiente} equipos</strong> con zonas por revisar · ${zPlanta.zonasAtacadas} atacadas OK →</button>` : ""}
              ${abRes ? `<button type="button" class="eq-unif-btn is-bad" onclick="window.goAlmacen?.({ filtro: 'pedir' })"><strong>${abRes.sinPedidoUrgente.length} repuestos</strong> sin stock ni pedido →</button>` : ""}
              <button type="button" class="eq-unif-btn" onclick="window.goIndicadores?.()">Ver Indicadores y Fallas →</button>
            </div>
          ` : ""}
          <div class="eq-filtros">
            ${seg("sede", [["", "Todas"], ["Sede 4", "Sede 4"], ["Planta 2", "Planta 2"]])}
            ${seg("tipo", [["", "Todos"], ["Proceso", "Proceso"], ["Auxiliar", "Auxiliar"]])}
            <button class="ux-chip ${homeFiltro.completa ? "is-on" : ""}" type="button" data-hf="completa:1" onclick="homeFiltrar('completa')">Solo fichas completas</button>
            <span class="eq-cuenta" id="homeCuenta"></span>
          </div>

          <div id="homeLista"></div>`;
        renderHomeLista();
      }
