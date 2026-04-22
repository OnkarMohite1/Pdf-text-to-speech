let voices = [];
let extractedText = "";

// Load voices
function loadVoices() {
  voices = speechSynthesis.getVoices();
  const voiceSelect = document.getElementById("voiceSelect");

  voiceSelect.innerHTML = "";

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });
}

speechSynthesis.onvoiceschanged = loadVoices;

// Extract PDF text 
async function extractText() {
  const file = document.getElementById("pdfFile").files[0];
  const status = document.getElementById("status");

  if (!file) {
    alert("Upload a PDF file.");
    return;
  }

  status.innerText = "Processing PDF...";
  const reader = new FileReader();

  reader.onload = async function () {
    const typedArray = new Uint8Array(this.result);
    const pdf = await pdfjsLib.getDocument(typedArray).promise;

    extractedText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      status.innerText = `Processing page ${i}...`;

      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      let text = content.items.map(item => item.str).join(" ");

      
      if (!text.trim()) {
        status.innerText = `Running OCR on page ${i}...`;

        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport }).promise;

        const result = await Tesseract.recognize(canvas, "eng");
        text = result.data.text;
      }

      extractedText += text + "\n\n";
    }

    document.getElementById("output").value = extractedText;
    status.innerText = "Done!";
  };

  reader.readAsArrayBuffer(file);
}

 function speakText() {
  let text = document.getElementById("output").value;

  if (!text.trim()) {
    alert("No text to speak.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);

  const selectedVoice = document.getElementById("voiceSelect").value;
  if (voices[selectedVoice]) {
    utterance.voice = voices[selectedVoice];
  }

  speechSynthesis.speak(utterance);
}

// Controls
function pauseSpeech() {
  speechSynthesis.pause();
}

function resumeSpeech() {
  speechSynthesis.resume();
}

function stopSpeech() {
  speechSynthesis.cancel();
}