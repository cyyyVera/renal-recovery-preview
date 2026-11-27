const form = document.querySelector("#preview-form");
const errorBox = document.querySelector("#form-errors");
const status = document.querySelector("#preview-status");
const staleNotice = document.querySelector("#stale-notice");
const fieldNames = ["category", "score", "option", "measurement", "additional"];
const fields = Object.fromEntries(fieldNames.map((name) => [name, form.elements.namedItem(name)]));
const example = { category: "B", score: "8", option: "yes", measurement: "12.5", additional: "0.1" };
let verified = false;

function clearErrors() {
  errorBox.hidden = true;
  errorBox.replaceChildren();
  for (const field of Object.values(fields)) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-errormessage");
  }
}

function markChanged() {
  staleNotice.hidden = !verified;
}

form.addEventListener("input", markChanged);
form.addEventListener("change", markChanged);

document.querySelector("#load-example").addEventListener("click", () => {
  for (const name of fieldNames) fields[name].value = example[name];
  clearErrors();
  markChanged();
  if (!verified) status.textContent = "Fictitious example loaded. Select Verify interface to check the interaction.";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  const invalidFields = Object.values(fields).filter((field) => !field.validity.valid);
  if (invalidFields.length) {
    verified = false;
    staleNotice.hidden = true;
    status.textContent = "The interface check is incomplete. No prediction was calculated.";
    const list = document.createElement("ul");
    for (const [index, field] of invalidFields.entries()) {
      const item = document.createElement("li");
      item.id = `field-error-${index}`;
      const label = field.labels[0].firstChild.textContent.trim();
      item.textContent = `Complete ${label.toLowerCase()} with a valid sample value.`;
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-errormessage", item.id);
      list.append(item);
    }
    errorBox.append(list);
    errorBox.hidden = false;
    invalidFields[0].focus();
    return;
  }
  verified = true;
  staleNotice.hidden = true;
  status.textContent = "Interface check complete. The example form is complete; no prediction was calculated.";
});

form.addEventListener("reset", () => {
  clearErrors();
  verified = false;
  staleNotice.hidden = true;
  status.textContent = "Ready for interface review. No algorithm is loaded.";
});
