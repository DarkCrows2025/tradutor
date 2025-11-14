document.getElementById("translateBtn").addEventListener("click", async () => {

    const fileInput = document.getElementById("fileInput");
    const rules = document.getElementById("rulesArea").value;
    const apiKey = document.getElementById("apiKey").value;
    const statusBox = document.getElementById("status");

    if (!fileInput.files.length) {
        alert("Selecione um arquivo DOCX.");
        return;
    }
    if (!apiKey) {
        alert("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");
        return;
    }

    statusBox.innerHTML = "Lendo arquivo DOCX…";

    const file = fileInput.files[0];
    const arrayBuffer = await file.arrayBuffer();

    // DOCX → HTML (mantém itálico, negrito e parágrafos)
    const mammothResult = await mammoth.convertToHtml({ arrayBuffer });
    const originalHTML = mammothResult.value;

    statusBox.innerHTML = "Enviando para OpenAI…";

    // Chamada à API da OpenAI usando GPT-5 Mini
    const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + apiKey,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "gpt-5-mini",
            input: rules + "\n\n---CONTEÚDO---\n\n" + originalHTML
        })
    });

    const data = await response.json();

    const translatedHTML =
        data.output_text ||
        data.choices?.[0]?.message?.content ||
        "";

    if (!translatedHTML) {
        statusBox.innerHTML = "Erro ao traduzir. Veja o console.";
        console.error("Erro na API:", data);
        return;
    }

    statusBox.innerHTML = "Gerando DOCX final…";

    // Converte o HTML traduzido em DOCX
    const converted = htmlDocx.asBlob(translatedHTML);

    // Baixa o arquivo
    saveAs(converted, "traduzido.docx");

    statusBox.innerHTML = "Pronto! Arquivo traduzido baixado.";
});
