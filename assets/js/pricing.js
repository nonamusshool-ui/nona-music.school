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

    const rates = updated ? { standard: 350, family: 300 } : { standard: 290, family: 250 };
    document.querySelector(".rate-notice").hidden = updated;
    document.querySelectorAll("[data-rate]").forEach(node => {
      node.textContent = rates[node.dataset.rate];
    });
    document.querySelectorAll("[data-lessons]").forEach(node => {
      const rate = node.closest(".special-grid") ? rates.family : rates.standard;
      const saving = rate * node.dataset.lessons - node.dataset.total;
      node.textContent = `Економія ${saving} грн`;
    });

    const single = document.querySelector('[data-package^="1 "]');
    if (!single) return;
    const label = `1 заняття — ${rates.standard} грн`;
    single.dataset.package = label;
    document.querySelector("#family-lesson-package").options[1].textContent =
      `1 заняття — ${rates.family} грн`;

    const field = document.querySelector('input[name="lesson_package"]');
    if (field.value.startsWith("1 ")) {
      field.value = label;
      document.querySelector("#selected-package").textContent = label;
    }
  }

  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  document.addEventListener("submit", refresh, true);
})();
