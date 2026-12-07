/* Portfolio Fazuldine Moustoifa — interactions */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("menu");

  if (toggle && nav) {
    const label = toggle.querySelector(".visually-hidden");

    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Fermer le menu" : "Ouvrir le menu";
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Referme le menu après un clic sur un lien
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    // Échap referme le menu
    nav.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Année du pied de page ---------- */
  const year = document.getElementById("annee");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Formulaire de contact ---------- */
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const status = form.querySelector(".form-status");

  const showStatus = (message, ok) => {
    status.hidden = false;
    status.textContent = message;
    status.classList.toggle("is-ok", ok);
    status.classList.toggle("is-error", !ok);
  };

  // Message de retour après passage par contact.php (?envoi=ok|erreur|invalide)
  const params = new URLSearchParams(window.location.search);
  const result = params.get("envoi");
  const messages = {
    ok: ["Message envoyé. Je vous réponds au plus vite.", true],
    invalide: ["Le message n'a pas été envoyé : vérifiez votre nom, votre e-mail et votre message.", false],
    erreur: ["Le message n'a pas pu partir. Écrivez-moi directement à moustoifafazuldine@gmail.com.", false],
  };
  if (messages[result]) {
    showStatus(...messages[result]);
    document.getElementById("contact").scrollIntoView();
    history.replaceState(null, "", window.location.pathname + "#contact");
  }

  // Vérification côté navigateur avant l'envoi
  const rules = {
    nom: (v) => v.trim().length >= 2 || "Indiquez votre nom.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Indiquez une adresse e-mail valide, par exemple nom@entreprise.fr.",
    message: (v) => v.trim().length >= 10 || "Votre message doit faire au moins 10 caractères.",
  };

  const setError = (field, text) => {
    const wrapper = field.closest(".field");
    let error = wrapper.querySelector(".field-error");
    if (text === true) {
      field.removeAttribute("aria-invalid");
      if (error) error.remove();
      return true;
    }
    field.setAttribute("aria-invalid", "true");
    if (!error) {
      error = document.createElement("p");
      error.className = "field-error";
      error.id = field.id + "-erreur";
      wrapper.appendChild(error);
      field.setAttribute("aria-describedby", error.id);
    }
    error.textContent = text;
    return false;
  };

  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => {
      if (field.value !== "") setError(field, rules[name](field.value));
    });
  });

  const WEB3FORMS_KEY = "d590701a-955c-4464-87e8-7664ef48448c";
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let firstInvalid = null;
    Object.keys(rules).forEach((name) => {
      const field = form.elements[name];
      const ok = setError(field, rules[name](field.value));
      if (!ok && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // Champ piège rempli : robot, on ne fait rien
    if (form.elements.site.value) return;

    const nom = form.elements.nom.value.trim();
    const email = form.elements.email.value.trim();
    const entreprise = form.elements.entreprise.value.trim();
    const message = form.elements.message.value.trim();

    // Envoi via Web3Forms : le message arrive directement dans ma boîte mail
    const data = {
      access_key: WEB3FORMS_KEY,
      subject: "Portfolio : message de " + nom + (entreprise ? " (" + entreprise + ")" : ""),
      from_name: "Portfolio fassoolll",
      name: nom,
      email: email,
      entreprise: entreprise || "non précisée",
      message: message,
    };

    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Envoi en cours…";
    submitBtn.disabled = true;

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (response.ok && json.success) {
        showStatus(...messages.ok);
        form.reset();
      } else {
        showStatus(...messages.erreur);
      }
    } catch (err) {
      showStatus(...messages.erreur);
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});
