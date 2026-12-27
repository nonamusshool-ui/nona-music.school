(() => {
  // Midnight in Kyiv (UTC+2 in January), independent of the visitor's timezone.
  const switchAt = Date.parse("2027-01-01T00:00:00+02:00");
  let timer;
  let applied;

  function refresh() {
    clearTimeout(timer);
    const remaining = switchAt - Date.now();
    const updated = remaining <= 0;
    if (!updated) timer = setTimeout(refresh, Math.min(remaining, 86400000));
    if (updated === applied) return;
    applied = updated;

    const totals = updated ? {
      standard: { 1: 350, 2: 680, 4: 1320, 6: 1920, 8: 2480 },
      family: { 1: 300, 2: 580, 4: 1120, 6: 1620, 8: 2080 },
    } : {
      standard: { 1: 290, 2: 570, 4: 1120, 6: 1650, 8: 2160 },
      family: { 1: 250, 2: 480, 4: 940, 6: 1380, 8: 1800 },
    };

    document.querySelector(".rate-notice").hidden = updated;
    document.querySelectorAll("[data-rate]").forEach(node => {
      node.textContent = totals[node.dataset.rate][1];
    });
    document.querySelectorAll("[data-lessons]").forEach(node => {
      const prices = node.closest(".special-grid") ? totals.family : totals.standard;
      const count = Number(node.dataset.lessons);
      const total = prices[count];
      const card = node.closest("article");
      card.querySelector("[data-total]").textContent = total;
      card.querySelector("[data-unit]").textContent = total / count;
      node.textContent = `Економія ${prices[1] * count - total} грн`;
    });

    function label(previous, prices) {
      const count = parseInt(previous, 10);
      if (!prices[count]) return previous;
      return `${count} ${count <= 4 ? "заняття" : "занять"} — ${prices[count]} грн`;
    }

    document.querySelectorAll("[data-package]").forEach(link => {
      link.dataset.package = label(link.dataset.package, totals.standard);
    });
    document.querySelectorAll("#family-lesson-package option").forEach(option => {
      option.textContent = label(option.textContent, totals.family);
    });

    const field = document.querySelector('input[name="lesson_package"]');
    if (field && field.value !== label(field.value, totals.standard)) {
      field.value = label(field.value, totals.standard);
      document.querySelector("#selected-package").textContent = field.value;
    }
  }

  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  document.addEventListener("submit", refresh, true);
})();
