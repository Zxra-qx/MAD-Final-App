import type { Country } from "../types/country";
 
export interface MultipleChoiceQuestion {
  correct: Country;
  choices: Country[];
}
 
// Randomly shuffle an array
export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
 
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
 
    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }
 
  return shuffled;
}
 
// Create four answer choices
export function createQuestion(
  correct: Country,
  countries: Country[],
): MultipleChoiceQuestion {
  const wrongAnswers = shuffle(
    countries.filter(
      (country) => country.code !== correct.code,
    ),
  ).slice(0, 3);
 
  const choices = shuffle([
    correct,
    ...wrongAnswers,
  ]);
 
  return {
    correct,
    choices,
  };
}
 
// Pick the countries that will be used as the
// correct answers during the game.
//
// Since we shuffle once and take unique Country objects,
// the same flag cannot be the correct answer twice.
export function createQuizCountries(
  countries: Country[],
  questionCount: number,
): Country[] {
  return shuffle(countries).slice(
    0,
    Math.min(questionCount, countries.length),
  );
}
