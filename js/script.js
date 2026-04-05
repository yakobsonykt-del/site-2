const revealElements = document.querySelectorAll(".reveal");
const form = document.getElementById("lead-form");
const successBox = document.getElementById("form-success");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (revealElements.length) {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }
}

if (form) {
  const fields = {
    name: form.querySelector("#name"),
    phone: form.querySelector("#phone"),
    comment: form.querySelector("#comment"),
  };

  const validators = {
    name(value) {
      if (!value.trim()) {
        return "Укажите имя для обратной связи.";
      }

      if (value.trim().length < 2) {
        return "Имя должно содержать не менее 2 символов.";
      }

      return "";
    },
    phone(value) {
      const digits = value.replace(/\D/g, "");

      if (!digits) {
        return "Укажите номер телефона.";
      }

      if (digits.length < 10) {
        return "Проверьте номер: должно быть не менее 10 цифр.";
      }

      return "";
    },
    comment(value) {
      if (!value.trim()) {
        return "Кратко опишите задачу или объект.";
      }

      if (value.trim().length < 10) {
        return "Добавьте чуть больше деталей, чтобы мы точнее оценили запрос.";
      }

      return "";
    },
  };

  // Простая маска делает ввод телефона понятнее, но не мешает вставке готового номера.
  fields.phone.addEventListener("input", (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 11);

    if (!digits) {
      event.target.value = "";
      return;
    }

    const normalized = digits[0] === "8" ? `7${digits.slice(1)}` : digits;
    const match = normalized.match(/^(\d)(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})$/);

    if (!match) {
      event.target.value = `+${normalized}`;
      return;
    }

    const [, country, code, first, second, third] = match;
    let result = `+${country}`;

    if (code) result += ` (${code}`;
    if (code && code.length === 3) result += ")";
    if (first) result += ` ${first}`;
    if (second) result += `-${second}`;
    if (third) result += `-${third}`;

    event.target.value = result;
  });

  const setFieldState = (fieldName, message) => {
    const field = fields[fieldName];
    const fieldWrap = field.closest(".form-field");
    const errorBox = form.querySelector(`[data-error-for="${fieldName}"]`);

    if (!fieldWrap || !errorBox) {
      return !message;
    }

    fieldWrap.classList.toggle("is-invalid", Boolean(message));
    errorBox.textContent = message;

    return !message;
  };

  const validateField = (fieldName) => {
    const validator = validators[fieldName];
    const value = fields[fieldName].value;
    const message = validator(value);
    return setFieldState(fieldName, message);
  };

  Object.keys(fields).forEach((fieldName) => {
    fields[fieldName].addEventListener("blur", () => validateField(fieldName));
    fields[fieldName].addEventListener("input", () => {
      const wrapper = fields[fieldName].closest(".form-field");

      if (wrapper?.classList.contains("is-invalid")) {
        validateField(fieldName);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isValid = Object.keys(fields).every((fieldName) => validateField(fieldName));

    if (!isValid) {
      const invalidField = form.querySelector(".form-field.is-invalid input, .form-field.is-invalid textarea");
      invalidField?.focus();
      successBox.classList.remove("is-visible");
      successBox.textContent = "";
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Отправляем...";

    // Имитация отправки, чтобы UX был ближе к реальному сценарию без подключения backend.
    window.setTimeout(() => {
      successBox.textContent =
        "Заявка принята. Специалист ВентЯКТ свяжется с вами в рабочее время, чтобы уточнить параметры объекта и подготовить расчёт.";
      successBox.classList.add("is-visible");
      form.reset();
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }, 900);
  });
}
