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
    const inputsValid = fields.every(field => field.validity.valid && Number.isFinite(field.valueAsNumber));
    const excessHours = inputsValid && hours * occurrences > 744;
    const valid = inputsValid && !excessHours;
    fields.forEach((field, index) => field.setAttribute("aria-invalid", String(!field.validity.valid || (excessHours && index !== 1))));
    if (!valid) {
      monthly.textContent = yearly.textContent = downtime.textContent = "—";
      error.textContent = excessHours ? "O total de horas paradas no mês não pode exceder 744 horas." : "Revise os campos: valores não negativos e quantidade inteira de paradas.";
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
