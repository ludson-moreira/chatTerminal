const form = document.getElementById("messageForm");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const alertArea = document.getElementById("alertArea");

function showAlert(type, message) {
  alertArea.innerHTML = `
    <div class="alert alert-${type} alert-custom mb-0" role="alert">
      ${message}
    </div>
  `;
}

function setLoading(isLoading) {
  sendBtn.disabled = isLoading;
  clearBtn.disabled = isLoading;
  sendBtn.textContent = isLoading ? "Enviando..." : "Enviar para o n8n";
}

clearBtn.addEventListener("click", () => {
  messageInput.value = "";
  alertArea.innerHTML = "";
  messageInput.focus();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  alertArea.innerHTML = "";

  const message = messageInput.value.trim();

  if (!message) {
    showAlert("warning", "Digite uma mensagem antes de enviar.");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch("/send-message", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      showAlert("success", data.message || "Mensagem enviada com sucesso.");
      messageInput.value = "";
    } else {
      showAlert("danger", data.error || "Erro ao enviar a mensagem.");
    }
  } catch (error) {
    showAlert("danger", "Falha de rede ou erro inesperado ao enviar.");
  } finally {
    setLoading(false);
  }
});