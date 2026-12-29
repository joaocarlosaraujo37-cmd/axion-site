(() => {
  "use strict";
  const form = document.getElementById("downtime-calc");
  const fields = ["hours", "loss", "occurrences"].map(id => document.getElementById(id));
  const monthly = document.getElementById("monthly");
  const yearly = document.getElementById("yearly");
  const downtime = document.getElementById("downtime");
  const error = document.getElementById("calc-error");
  const cta = document.getElementById("calc-contact");
  const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
  const contact = "https://wa.me/5511989774997?text=";
  function update() {
    const [hours, loss, occurrences] = fields.map(field => field.valueAsNumber);
    const valid = fields.every(field => field.validity.valid && Number.isFinite(field.valueAsNumber)) && hours * occurrences <= 744;
    fields.forEach(field => field.setAttribute("aria-invalid", String(!field.validity.valid)));
    if (!valid) {
      monthly.textContent = yearly.textContent = downtime.textContent = "—";
      error.textContent = "Revise os números. O total de horas paradas por mês deve ficar entre 0 e 744.";
      error.hidden = false;
      cta.href = contact + encodeURIComponent("Olá! Gostaria de avaliar as paradas da operação com a Axion.");
      return;
    }
    error.hidden = true;
    const totalHours = hours * occurrences;
    const total = totalHours * loss;
    monthly.textContent = currency.format(total);
    yearly.textContent = currency.format(total * 12);
    downtime.textContent = number.format(totalHours) + " h";
    const msg = "Olá! Usei o simulador da Axion e gostaria de avaliar minha operação.\n" +
      "Horas por parada: " + number.format(hours) + "\n" +
      "Paradas por mês: " + number.format(occurrences) + "\n" +
      "Perda estimada/h: " + currency.format(loss) + "\n" +
      "Perda mensal estimada: " + currency.format(total);
    cta.href = contact + encodeURIComponent(msg);
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("reset", () => requestAnimationFrame(update));
  update();
})();
