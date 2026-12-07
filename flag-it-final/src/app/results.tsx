import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import GlobeImage from "../components/GlobeImage";
import { useGame } from "../context/GameContext";

export default function ResultsScreen() {
  const router = useRouter();
  const { mode, continent } = useLocalSearchParams<{
    mode?: string;
    continent?: string;
  }>();

  const {
    correctAnswers,
    incorrectAnswers,
    totalQuestions,
    score,
    answers,
    resetGame,
    flagRevealHistory,
  } = useGame();

  const isFlagReveal = mode === "flag-reveal";
  const latestRound = flagRevealHistory[0];
  const wins = flagRevealHistory.filter((round) => round.won).length;
  const losses = flagRevealHistory.length - wins;
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  function handlePlayAgain() {
    resetGame();

    if (isFlagReveal) {
      router.replace({
        pathname: "/flag-reveal",
        params: continent ? { continent } : {},
      });
      return;
    }

    router.replace("/play");
  }

  function handleReturnHome() {
    resetGame();
    router.replace("/");
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Flag It!</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {isFlagReveal ? "Flag Reveal Results" : "Quiz Results"}
          </Text>
        </View>

        <Text style={styles.heading}>
          {isFlagReveal
            ? latestRound?.won ? "You Won!" : "Round Finished"
            : "Great Job!"}
        </Text>

        <Text style={styles.subtitle}>
          {isFlagReveal && latestRound
            ? `The flag was ${latestRound.country}.`
            : "You completed the quiz!"}
        </Text>

        <GlobeImage size={150} />

        {isFlagReveal ? (
          <>
            <View style={styles.statsRow}>
              <View style={styles.correctCard}>
                <Text style={styles.correctText}>Wins: {wins}</Text>
              </View>
              <View style={styles.incorrectCard}>
                <Text style={styles.incorrectText}>Losses: {losses}</Text>
              </View>
            </View>

            <Text style={styles.summaryTitle}>Flag Reveal History</Text>

            {flagRevealHistory.length === 0 && (
              <Text style={styles.emptyText}>No Flag Reveal rounds saved yet.</Text>
            )}

            {flagRevealHistory.map((round, index) => {
              const roundNumber = flagRevealHistory.length - index;

              return (
                <View key={roundNumber} style={styles.historyCard}>
                  <Text style={styles.roundTitle}>
                    {index === 0 ? "Latest Round" : `Round ${roundNumber}`}
                  </Text>

                  <Text
                    style={[
                      round.won ? styles.correctText : styles.incorrectText,
                      styles.roundOutcome,
                    ]}
                  >
                    {round.won ? "Won" : "Lost"} · {round.country}
                  </Text>

                  {round.guesses.map((guess, guessIndex) => (
                    <View key={guessIndex} style={styles.answerRow}>
                      <Text style={styles.country}>
                        {guessIndex + 1}. {guess.typed}
                        {guess.confirmedCountry ? ` → ${guess.confirmedCountry}` : ""}
                      </Text>
                      <Text style={guess.correct ? styles.correctText : styles.incorrectText}>
                        {guess.correct ? "Correct" : "Incorrect"}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </>
        ) : (
          <>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreTitle}>Your Final Score</Text>
              <Text style={styles.score}>{score} / {totalQuestions}</Text>
              <Text style={styles.percentage}>{percentage}% Correct</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.correctCard}>
                <Text style={styles.correctText}>{correctAnswers} Correct</Text>
              </View>
              <View style={styles.incorrectCard}>
                <Text style={styles.incorrectText}>{incorrectAnswers} Incorrect</Text>
              </View>
            </View>

            <Text style={styles.summaryTitle}>Answer Summary</Text>

            {answers.length === 0 && (
              <Text style={styles.emptyText}>No answers recorded yet.</Text>
            )}

            {answers.map((answer, index) => (
              <View key={index} style={styles.answerRow}>
                <Text style={styles.country}>{answer.country}</Text>
                <Text style={answer.isCorrect ? styles.correctText : styles.incorrectText}>
                  {answer.isCorrect ? "Correct" : "Incorrect"}
                </Text>
              </View>
            ))}
          </>
        )}

        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={handlePlayAgain}
        >
          <Text style={styles.buttonText}>Play Again</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={handleReturnHome}
        >
          <Text style={styles.buttonText}>Return Home</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#BED3EF",
  },
  content: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 40,
    alignItems: "center",
  },
  title: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 12,
  },
  badge: {
    backgroundColor: "#BEF2C4",
    borderRadius: 25,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
  },
  badgeText: { fontSize: 20, fontWeight: "bold" },
  heading: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  scoreCard: {
    width: "100%",
    backgroundColor: "#DFF3DE",
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  scoreTitle: { fontSize: 25, fontWeight: "bold" },
  score: { fontSize: 58, fontWeight: "bold" },
  percentage: { fontSize: 22, fontWeight: "bold" },
  statsRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginBottom: 8,
  },
  correctCard: {
    flex: 1,
    backgroundColor: "#BEF2C4",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  incorrectCard: {
    flex: 1,
    backgroundColor: "#E5DADF",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  correctText: {
    color: "#386744",
    fontSize: 18,
    fontWeight: "bold",
  },
  incorrectText: {
    color: "#934454",
    fontSize: 18,
    fontWeight: "bold",
  },
  summaryTitle: {
    alignSelf: "flex-start",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  historyCard: {
    width: "100%",
    backgroundColor: "#F1F7FF",
    padding: 12,
    borderRadius: 18,
    marginBottom: 10,
  },
  roundTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  roundOutcome: { marginBottom: 10 },
  answerRow: {
    width: "100%",
    backgroundColor: "#E8F1FC",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  country: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyText: { fontSize: 16, marginVertical: 12 },
  button: {
    width: "100%",
    backgroundColor: "#BEF2C4",
    borderRadius: 35,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000000",
  },
});
