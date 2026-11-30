// Shared participant markup. No Firebase dependency or vote side effects.
(function () {
    function escapeHtml(s) { return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"); }
    function getMultiButtonClass(index, total) {
      if (total === 2) {
        return index === 0 ? "answerBtn--green" : "answerBtn--red";
      }

      if (total === 3) {
        if (index === 0) return "answerBtn--green";
        if (index === 1) return "answerBtn--yellow";
        return "answerBtn--red";
      }

      const palette = [
        "answerBtn--blue",
        "answerBtn--green",
        "answerBtn--yellow",
        "answerBtn--red",
        "answerBtn--purple",
        "answerBtn--teal",
        "answerBtn--slate"
      ];

      return palette[index % palette.length];
    }

    function multi(choices, isLocked = false, selectedValue = null, pressedValue = null) {
      const buttons = choices.map((c, idx) => {
        const label = (c && (c.label || c.text)) ? (c.label || c.text) : ("Valg " + (idx + 1));
        const value = (c && c.id) ? c.id : label;
        const btnClass = getMultiButtonClass(idx, choices.length);

        const isSelected = selectedValue !== null && String(selectedValue) === String(value);
        const isDimmed = isLocked && selectedValue !== null && !isSelected;
        const isPressed = pressedValue !== null && String(pressedValue) === String(value);
        const isDead = isLocked;

        const stateClasses = [
          isSelected ? "is-selected" : "",
          isDimmed ? "is-dimmed" : "",
          isPressed ? "is-pressed" : "",
          isDead ? "is-dead" : ""
        ].filter(Boolean).join(" ");

        const disabledAttr = isLocked ? "disabled" : "";

        return `
          <button
            type="button"
            class="answerBtn ${btnClass} ${stateClasses}"
            data-v="${encodeURIComponent(String(value))}"
            ${disabledAttr}>
            ${escapeHtml(label)}
          </button>
        `;
      }).join("");

      return  `
        <strong>Velg ett svar</strong>
        <div class="answerGrid" id="choiceRow">${buttons}</div>
      `;

    }
    function likert(isLocked = false) {
      const disabledAttr = isLocked ? "disabled" : "";
      return  `
        <strong>Velg tall</strong><br>
        <div class="mt20">
          <input id="likertInput" class="input" type="number" inputmode="decimal" min="0" max="10" step="any" placeholder="0-10" ${disabledAttr} />
          <button id="likertSend" class="btn" ${disabledAttr}>Send svar</button>
        </div>
      `;
    }
    function open(isLocked = false) {
      const disabledAttr = isLocked ? "disabled" : "";
      return  `
        <strong>Skriv svaret ditt</strong><br>
        <div class="mt20">
          <textarea id="openInput" class="inputArea" rows="4" maxlength="1000" placeholder="Skriv svaret ditt (maks 1000 tegn)..." ${disabledAttr}></textarea>
          <div class="mt20">
            <button id="openSend" class="btn" ${disabledAttr}>Send svar</button>
          </div>
        </div>
      `;
    }
    function wordcloud(isLocked = false) {
      const disabledAttr = isLocked ? "disabled" : "";
      return  `
        <strong>Skriv inntil tre ord</strong>
        <div>Minst ett felt må fylles ut. Ett ord per felt.</div>
        ${[1, 2, 3].map(n => `
          <div class="mt20">
            <label for="wcInput${n}">Ord ${n}</label><br>
            <input id="wcInput${n}" class="inputWide" type="text" maxlength="60" placeholder="Ord ${n}" ${disabledAttr} />
          </div>`).join("")}
        <div class="mt20"><button id="wcSend" class="btn" ${disabledAttr}>Send svar</button></div>
      `;
    }
    function question(q) {
      const text = q && q.text ? String(q.text).trim() : "";
      return text ? `<div>${escapeHtml(text)}</div>` : `<span class="mono">Venter på spørsmålsformulering…</span>`;
    }
    window.ParticipantUI = {multi, likert, open, wordcloud, question};
})();
