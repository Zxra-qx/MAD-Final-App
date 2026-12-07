src/app/multiple-choice.tsx
 
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
 
import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";
 
import { useEffect, useState } from "react";
 
import BackButton from "../components/BackButton";
import GameButton from "../components/GameButton";
import ScreenContainer from "../components/ScreenContainer";
import AnswerButton, {
  AnswerState,
} from "../components/AnswerButton";
import CustomText from "../components/CustomText";
 
import { useGame } from "../context/GameContext";
 
import { getCountries } from "../services/countryApi";
 
import type { Country } from "../types/country";
 
import {
  createQuestion,
  createQuizCountries,
  MultipleChoiceQuestion,
} from "../utils/questions";
 
import { COLORS } from "../constants/theme";
 
const MAX_QUESTIONS = 10;
 
export default function MultipleChoiceScreen() {
  const router = useRouter();
 
  // Continent passed from Zara's continent screen
  const { continent } =
    useLocalSearchParams<{
      continent?: string;
    }>();
 
  // Carl's shared scoring system
  const {
    score,
    addCorrectAnswer,
    addIncorrectAnswer,
  } = useGame();
 
  const [countries, setCountries] =
    useState<Country[]>([]);
 
  const [quizCountries, setQuizCountries] =
    useState<Country[]>([]);
 
  const [question, setQuestion] =
    useState<MultipleChoiceQuestion | null>(null);
 
  const [questionIndex, setQuestionIndex] =
    useState(0);
 
  const [selectedAnswer, setSelectedAnswer] =
    useState<string | null>(null);
 
  const [feedback, setFeedback] =
    useState("");
 
  const [loading, setLoading] =
    useState(true);
 
  const [loadError, setLoadError] =
    useState("");
 
  const answered = selectedAnswer !== null;
 
  /*
   * Load countries from Julian's API.
   * getCountries() already supports continent filtering.
   */
  useEffect(() => {
    let active = true;
 
    async function loadCountries() {
      try {
        setLoading(true);
        setLoadError("");
 
        const playableCountries =
          await getCountries(continent);
 
        if (!active) {
          return;
        }
 
        if (playableCountries.length < 4) {
          setLoadError(
            "Not enough countries are available for multiple choice.",
          );
          setLoading(false);
          return;
        }
 
        /*
         * Select the correct-answer countries once.
         * This prevents repeated flags.
         */
        const selectedCountries =
          createQuizCountries(
            playableCountries,
            MAX_QUESTIONS,
          );
 
        setCountries(playableCountries);
        setQuizCountries(selectedCountries);
 
        setQuestion(
          createQuestion(
            selectedCountries[0],
            playableCountries,
          ),
        );
 
        setQuestionIndex(0);
        setSelectedAnswer(null);
        setFeedback("");
        setLoading(false);
      } catch {
        if (active) {
          setLoadError(
            "Could not load countries. Check your connection and try again.",
          );
 
          setLoading(false);
        }
      }
    }
 
    loadCountries();
 
    return () => {
      active = false;
    };
  }, [continent]);
 
  // Check selected answer
  function handleAnswer(country: Country) {
    if (!question || answered) {
      return;
    }
 
    setSelectedAnswer(country.code);
 
    if (
      country.code === question.correct.code
    ) {
      setFeedback("Correct!");
 
      addCorrectAnswer(
        question.correct.name,
      );
    } else {
      setFeedback(
        `Incorrect! The correct answer is ${question.correct.name}.`,
      );
 
      addIncorrectAnswer(
        question.correct.name,
      );
    }
  }
 
  // Set button colour/state after answering
  function getAnswerState(
    country: Country,
  ): AnswerState {
    if (!question || !answered) {
      return "default";
    }
 
    // Always show correct answer in green
    if (
      country.code === question.correct.code
    ) {
      return "correct";
    }
 
    // Selected wrong answer becomes red
    if (
      country.code === selectedAnswer
    ) {
      return "incorrect";
    }
 
    // Other answers fade out
    return "disabled";
  }
 
  // Move to next question
  function handleNextQuestion() {
    const nextIndex =
      questionIndex + 1;
 
    // Game finished
    if (
      nextIndex >= quizCountries.length
    ) {
      router.replace("/results");
      return;
    }
 
    const nextCorrect =
      quizCountries[nextIndex];
 
    setQuestion(
      createQuestion(
        nextCorrect,
        countries,
      ),
    );
 
    setQuestionIndex(nextIndex);
 
    setSelectedAnswer(null);
    setFeedback("");
  }
 
  // API loading screen
  if (loading) {
    return (
<ScreenContainer>
<View style={styles.center}>
<ActivityIndicator
            size="large"
            color={COLORS.button}
          />
 
          <CustomText
            fontSize={18}
            color={COLORS.title}
>
            Loading flags...
</CustomText>
</View>
</ScreenContainer>
    );
  }
 
  // API error
  if (loadError || !question) {
    return (
<ScreenContainer>
<BackButton />
 
        <View style={styles.center}>
<CustomText
            fontSize={18}
            color="#934454"
>
            {loadError ||
              "Could not create a question."}
</CustomText>
</View>
</ScreenContainer>
    );
  }
 
  return (
<ScreenContainer>
<BackButton />
 
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.content
        }
>
        {/* App title */}
<CustomText
          fontSize={38}
          fontWeight="800"
          color={COLORS.title}
>
          Flag It!
</CustomText>
 
        {/* Score and progress */}
<View style={styles.gameInfo}>
<CustomText
            fontSize={17}
            color={COLORS.title}
>
            Score: {score}
</CustomText>
 
          <CustomText
            fontSize={17}
            color={COLORS.title}
>
            Question{" "}
            {questionIndex + 1}/
            {quizCountries.length}
</CustomText>
</View>
 
        <View style={styles.titlePill}>
<CustomText
            fontSize={23}
            fontWeight="800"
            color={COLORS.title}
>
            Guess the Flag!
</CustomText>
</View>
 
        {/* Globe behind flag */}
<View style={styles.flagContainer}>
<Image
            source={require(
              "../../assets/images/Globe.png"
            )}
            style={styles.globe}
            resizeMode="contain"
          />
 
          <Image
            source={{
              uri: question.correct.flagUrl,
            }}
            style={styles.flag}
            resizeMode="contain"
          />
</View>
 
        {/* Four choices */}
<View style={styles.answers}>
          {question.choices.map(
            (country) => (
<AnswerButton
                key={country.code}
                label={country.name}
                state={getAnswerState(
                  country,
                )}
                disabled={answered}
                onPress={() =>
                  handleAnswer(country)
                }
              />
            ),
          )}
</View>
 
        {/* Correct / incorrect feedback */}
        {answered && (
<View style={styles.feedback}>
<CustomText
              fontSize={19}
              color={
                selectedAnswer ===
                question.correct.code
                  ? "#386744"
                  : "#934454"
              }
>
              {feedback}
</CustomText>
 
            <GameButton
              title={
                questionIndex + 1 >=
                quizCountries.length
                  ? "See Results"
                  : "Next Question"
              }
              onPress={
                handleNextQuestion
              }
            />
</View>
        )}
</ScrollView>
</ScreenContainer>
  );
}
 
const styles =
  StyleSheet.create({
    content: {
      alignItems: "center",
      paddingTop: 28,
      paddingBottom: 40,
    },
 
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 15,
    },
 
    gameInfo: {
      width: "100%",
      flexDirection: "row",
      justifyContent:
        "space-between",
      marginTop: 20,
      marginBottom: 18,
    },
 
    titlePill: {
      backgroundColor:
        "#BEF2C4",
 
      borderRadius: 999,
 
      paddingHorizontal: 30,
      paddingVertical: 10,
    },
 
    flagContainer: {
      width: "100%",
      height: 260,
 
      alignItems: "center",
      justifyContent: "center",
 
      marginVertical: 15,
    },
 
    globe: {
      position: "absolute",
 
      width: 290,
      height: 290,
 
      opacity: 0.65,
    },
 
    flag: {
      width: 180,
      height: 115,
 
      zIndex: 2,
    },
 
    answers: {
      width: "100%",
      marginTop: 8,
    },
 
    feedback: {
      width: "100%",
 
      alignItems: "center",
 
      gap: 12,
 
      marginTop: 5,
    },
  });
