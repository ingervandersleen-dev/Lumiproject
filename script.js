// 1. Jouw Model Link
const URL = "https://teachablemachine.withgoogle.com/models/Avxe8WJ4g/";

// 2. De Afbeeldingen (Zorg dat de namen EXACT zo in je map 'my_images' staan)
const images = {
  Slapende: "my_images/Slapende_Lumi.png",
  Schrikkende: "my_images/Schrikkende_Lumi.png",
  Zingende: "my_images/Zingende_Lumi.png",
};

let model, webcam, imageDiv, predictionDiv;
let status = "slapend";
let timerStart = 0;

async function init() {
  // Gebruik tmImage voor een Image model
  model = await tmImage.load(URL + "model.json", URL + "metadata.json");

  imageDiv = document.getElementById("image-display");
  predictionDiv = document.getElementById("prediction");

  // Toon de eerste afbeelding direct
  updateImage();

  // Webcam instellen
  webcam = new tmImage.Webcam(300, 300, true);
  await webcam.setup();
  await webcam.play();
  document.getElementById("webcam-container").appendChild(webcam.canvas);

  window.requestAnimationFrame(loop);
}

async function loop() {
  webcam.update();
  await predict();
  window.requestAnimationFrame(loop);
}

function updateImage() {
  if (status === "slapend") {
    imageDiv.innerHTML = `<img src="${images.Slapende}" style="width:300px;">`;
    predictionDiv.innerText = "Lumi slaapt...";
  } else if (status === "schrikkend") {
    imageDiv.innerHTML = `<img src="${images.Schrikkende}" style="width:300px;">`;
    predictionDiv.innerText = "AAHH!";
  } else if (status === "zingend") {
    imageDiv.innerHTML = `<img src="${images.Zingende}" style="width:300px;">`;
    predictionDiv.innerText = "Lumi zingt!";
  }
}
// Bovenaan bij je andere variabelen
let liedje = new Audio("my_sounds/Lumi_Liedje.mp3");
liedje.loop = true; // Dit zorgt dat het liedje herhaalt als het lang duurt

async function predict() {
  const prediction = await model.predict(webcam.canvas);
  const nu = Date.now();

  const ietsGezien = prediction.find(
    (p) => p.className.toLowerCase() !== "niks"
  );
  const ietsProb = ietsGezien ? ietsGezien.probability : 0;

  // 1. Van SLAPEND naar SCHRIKKEND
  if (status === "slapend" && ietsProb > 0.8) {
    status = "schrikkend";
    timerStart = nu;
    updateImage();
  }

  // 2. Van SCHRIKKEND naar ZINGEND
  else if (status === "schrikkend" && nu - timerStart > 3000) {
    status = "zingend";
    timerStart = nu;
    updateImage();

    // START DE MUZIEK
    liedje.play();
  }

  // 3. RESET naar SLAPEND
  else if (status === "zingend" && nu - timerStart > 4000 && ietsProb < 0.2) {
    status = "slapend";
    updateImage();

    // STOP DE MUZIEK EN RESET NAAR BEGIN
    liedje.pause();
    liedje.currentTime = 0;
  }
}
init();
