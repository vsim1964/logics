"use strict";

for (const form of document.querySelectorAll(".exercise")) {
  const questions = [...form.querySelectorAll("fieldset")];
  const score = form.querySelector("output");

  function clearFeedback() {
    score.textContent = "";
    for (const question of questions) {
      question.querySelector(".feedback").hidden = true;
    }
  }

  form.addEventListener("change", clearFeedback);
  form.addEventListener("reset", clearFeedback);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let correctCount = 0;
    for (const question of questions) {
      const selected = question.querySelector("input:checked");
      const correct = selected?.value === question.dataset.answer;
      const feedback = question.querySelector(".feedback");
      const answer = question.querySelectorAll("label")[Number(question.dataset.answer)].textContent.trim();
      if (correct) correctCount += 1;
      feedback.dataset.correct = String(correct);
      feedback.querySelector(".verdict").textContent = correct ? "Верно." : "Верный ответ — " + answer + ".";
      feedback.hidden = false;
    }
    score.textContent = "Верных ответов: " + correctCount + " из " + questions.length + ".";
  });
}

const slider = document.querySelector("#evening");
const result = document.querySelector("#evening-result");

function updateSchedule() {
  const share = Number(slider.value);
  const visits = 40 + 2 * share;
  const choice = visits === 100
    ? "По заданному критерию варианты равноценны."
    : "По заданному критерию выигрывают " + (visits > 100 ? "вечерние" : "дневные") + " часы.";
  slider.setAttribute("aria-valuetext", share + "%");
  result.textContent = share + "%. Дневные часы — 100 визитов. Вечерние — " + visits + " визитов. " + choice;
}

slider.addEventListener("input", updateSchedule);
updateSchedule();
