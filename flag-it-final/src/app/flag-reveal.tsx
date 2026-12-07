import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BackButton from "../components/BackButton";
import GameButton from "../components/GameButton";
import SubmitButton from "../components/SubmitButton";
import { useGame, type FlagRevealGuess } from "../context/GameContext";
import { filterCountriesByContinent, getCountries } from "../services/countryApi";
import type { Country } from "../types/country";

const MAX_GUESSES = 5;
const TILE_COUNT = 6;
const TILE_ROWS = [
  [3, 0, 4],
  [1, 5, 2],
];

const EASY_COUNTRY_CODES = new Set([
  "CA", "US", "MX", "JM", "CU",
  "BR", "AR", "CL", "CO", "PE",
  "GB", "FR", "DE", "IT", "ES", "PT", "GR", "SE",
  "JP", "CN", "KR", "IN", "TH", "PH", "VN", "SG",
  "EG", "ZA", "KE", "NG", "MA", "GH",
  "AU", "NZ", "FJ",
]);

const COLORS = {
  background: "#AED8FA",
  mint: "#A7F5C1",
  navy: "#002B65",
  blue: "#2F80ED",
  flagCover: "#E9FFFF",
  tileBorder: "#A9D5DE",
  input: "#F8FCFF",
  inputBorder: "#D0E7DA",
  usedDot: "#CCCCCC",
  errorBackground: "#FEE2E2",
  errorBorder: "#F87171",
  errorText: "#991B1B",
};

function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function countryNames(country: Country): string[] {
  return [country.name, country.officialName].map(normalizeName).filter(Boolean);
}

function spellingDistance(guess: string, name: string): number {
  const distances = Array.from({ length: guess.length + 1 }, (_, row) =>
    Array.from({ length: name.length + 1 }, (_, column) =>
      row === 0 || column === 0 ? row + column : 0,
    ),
  );

  for (let row = 1; row <= guess.length; row++) {
    for (let column = 1; column <= name.length; column++) {
      const substitution = guess[row - 1] === name[column - 1] ? 0 : 1;

      distances[row][column] = Math.min(
        distances[row - 1][column] + 1,
        distances[row][column - 1] + 1,
        distances[row - 1][column - 1] + substitution,
      );

      if (
        row > 1 &&
        column > 1 &&
        guess[row - 1] === name[column - 2] &&
        guess[row - 2] === name[column - 1]
      ) {
        distances[row][column] = Math.min(
          distances[row][column],
          distances[row - 2][column - 2] + 1,
        );
      }
    }
  }

  return distances[guess.length][name.length];
}

function suggestCountry(guess: string, countries: Country[]): Country | undefined {
  const maxEdits = guess.length >= 8 ? 2 : guess.length >= 4 ? 1 : 0;
  if (maxEdits === 0) return undefined;

  let closest: Country | undefined;
  let closestDistance = maxEdits + 1;
  let tied = false;

  for (const country of countries) {
    const distance = Math.min(
      ...countryNames(country).map((name) =>
        Math.abs(guess.length - name.length) <= maxEdits
          ? spellingDistance(guess, name)
          : Infinity,
      ),
    );

    if (distance < closestDistance) {
      closest = country;
      closestDistance = distance;
      tied = false;
    } else if (
      closest &&
      distance === closestDistance &&
      closest.code !== country.code
    ) {
      tied = true;
    }
  }

  return tied ? undefined : closest;
}

export default function FlagRevealScreen() {
  const { continent } = useLocalSearchParams<{ continent?: string }>();
  const [round, setRound] = useState(0);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <BackButton />
          <Text accessibilityRole="header" style={styles.title}>
            Flag It!
          </Text>
          <View style={styles.titlePill}>
            <Text style={styles.modeTitle}>Flag Reveal</Text>
          </View>
        </View>

        <FlagRevealRound
          key={`${continent ?? "world"}:${round}`}
          continent={continent}
          restart={() => setRound((previous) => previous + 1)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function FlagRevealRound({
  continent,
  restart,
}: {
  continent?: string;
  restart: () => void;
}) {
  const router = useRouter();
  const {
    resetGame,
    addCorrectAnswer,
    addIncorrectAnswer,
    saveFlagRevealRound,
  } = useGame();
  const resultsOpened = useRef(false);

  const [roundData, setRoundData] = useState<{
    target: Country;
    countries: Country[];
  }>();
  const [loadError, setLoadError] = useState("");
  const [guessError, setGuessError] = useState("");
  const [imageReady, setImageReady] = useState(false);
  const [flagRatio, setFlagRatio] = useState(2);
  const [input, setInput] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [attempts, setAttempts] = useState<FlagRevealGuess[]>([]);
  const [suggestion, setSuggestion] = useState<Country>();

  useEffect(() => {
    let active = true;

    getCountries()
      .then((countries) => {
        if (!active) return;

        const playable = filterCountriesByContinent(countries, continent);

        if (playable.length === 0) {
          setLoadError("No playable flags were found for this selection.");
          return;
        }

        const easyCountries = playable.filter((country) =>
          EASY_COUNTRY_CODES.has(country.code.toUpperCase()),
        );
        const flagPool = easyCountries.length > 0 ? easyCountries : playable;
        const target = flagPool[Math.floor(Math.random() * flagPool.length)];

        setRoundData({ target, countries });
      })
      .catch(() => {
        if (active) {
          setLoadError("Couldn’t load countries. Check your connection and try again.");
        }
      });

    return () => {
      active = false;
    };
  }, [continent]);

  const target = roundData?.target;
  const lastAttempt = attempts[attempts.length - 1];
  const won = lastAttempt?.correct ?? false;
  const guessesLeft = MAX_GUESSES - attempts.length;
  const finished = won || guessesLeft === 0;
  const visibleTiles = finished ? TILE_COUNT : attempts.length;

  useEffect(() => {
    if (!finished || !target || resultsOpened.current) return;

    const timer = setTimeout(() => {
      if (resultsOpened.current) return;
      resultsOpened.current = true;

      saveFlagRevealRound({
        country: target.name,
        won,
        guesses: attempts,
      });

      resetGame();
      if (won) {
        addCorrectAnswer(target.name);
      } else {
        addIncorrectAnswer(target.name);
      }

      router.replace({
        pathname: "/results",
        params: {
          mode: "flag-reveal",
          ...(continent ? { continent } : {}),
        },
      });
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    finished,
    target,
    won,
    attempts,
    continent,
    router,
    resetGame,
    addCorrectAnswer,
    addIncorrectAnswer,
    saveFlagRevealRound,
  ]);

  function recordAttempt(correct: boolean, confirmedCountry?: string) {
    const guess: FlagRevealGuess = {
      typed: input.trim(),
      confirmedCountry,
      correct,
    };

    setAttempts((previous) => {
      if (
        previous.length >= MAX_GUESSES ||
        previous[previous.length - 1]?.correct
      ) {
        return previous;
      }

      return [...previous, guess];
    });

    setInput("");
    setGuessError("");
    setSuggestion(undefined);
  }

  function submitGuess() {
    if (!roundData || !imageReady || finished || !input.trim() || suggestion) {
      return;
    }

    const guess = normalizeName(input);
    const { target, countries } = roundData;

    if (countryNames(target).includes(guess)) {
      recordAttempt(true);
      return;
    }

    if (countries.some((country) => countryNames(country).includes(guess))) {
      recordAttempt(false);
      return;
    }

    const proposedCountry = suggestCountry(guess, countries);

    if (proposedCountry) {
      setGuessError("");
      setSuggestion(proposedCountry);
      return;
    }

    setGuessError("Enter a valid country name. No guess was used.");
  }

  if (loadError) {
    return (
      <View style={styles.answerPanel}>
        <Text accessibilityRole="alert" style={styles.errorText}>
          {loadError}
        </Text>
        <GameButton title="TRY AGAIN" onPress={restart} style={styles.button} />
      </View>
    );
  }

  if (!target) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.navy} />
        <Text style={styles.bodyText}>Loading countries…</Text>
      </View>
    );
  }

  const resultText = won
    ? lastAttempt?.confirmedCountry
      ? `Correct! Your confirmed guess was ${target.name}.`
      : `Correct! The flag is ${target.name}.`
    : `Incorrect. Out of guesses! The flag is ${target.name}.`;

  return (
    <>
      <View style={styles.flagFrame}>
        <View
          accessible
          accessibilityLabel={
            finished
              ? `Flag of ${target.name}`
              : `Flag with ${visibleTiles} of ${TILE_COUNT} tiles revealed`
          }
          style={[styles.flagArea, { aspectRatio: flagRatio }]}
        >
          <Image
            accessible={false}
            source={{ uri: target.flagUrl }}
            resizeMode="contain"
            onLoad={({ nativeEvent }) => {
              const source = nativeEvent.source;

              if (source && source.width > 0 && source.height > 0) {
                setFlagRatio(source.width / source.height);
              }

              setImageReady(true);
            }}
            onError={() => setLoadError("Couldn’t load the flag image.")}
            style={[styles.flagImage, { opacity: imageReady ? 1 : 0 }]}
          />

          {imageReady && !finished && (
            <View pointerEvents="none" style={styles.tileGrid}>
              {TILE_ROWS.map((row, index) => (
                <View key={index} style={styles.tileRow}>
                  {row.map((revealOrder) => (
                    <View
                      key={revealOrder}
                      style={[
                        styles.tile,
                        revealOrder >= visibleTiles && styles.coveredTile,
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          )}

          {!imageReady && (
            <ActivityIndicator color={COLORS.navy} style={styles.flagLoader} />
          )}
        </View>
      </View>

      <View style={styles.guessBar}>
        <Text accessibilityLiveRegion="polite" style={styles.guessCount}>
          Guesses Left: {guessesLeft}
        </Text>
        <View style={styles.guessDots}>
          {Array.from({ length: MAX_GUESSES }, (_, index) => (
            <View
              key={index}
              style={[styles.guessDot, index >= guessesLeft && styles.usedDot]}
            />
          ))}
        </View>
      </View>

      <View style={styles.answerPanel}>
        {finished ? (
          <Text
            accessibilityLiveRegion="polite"
            style={won ? styles.resultText : styles.errorText}
          >
            {resultText}
          </Text>
        ) : (
          <>
            <TextInput
              accessibilityLabel="Country guess"
              placeholder="Type your answer..."
              placeholderTextColor="#626B75"
              value={input}
              onChangeText={(text) => {
                setInput(text);
                setGuessError("");
              }}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onSubmitEditing={submitGuess}
              autoCorrect={false}
              editable={imageReady && !suggestion}
              returnKeyType="go"
              maxLength={100}
              style={[styles.input, inputFocused && styles.inputFocused]}
            />

            {suggestion ? (
              <>
                <Text accessibilityLiveRegion="polite" style={styles.resultText}>
                  Did you mean {suggestion.name}?
                </Text>
                <GameButton
                  title={`Yes, use ${suggestion.name}`}
                  onPress={() =>
                    recordAttempt(suggestion.code === target.code, suggestion.name)
                  }
                  style={styles.button}
                />
                <GameButton
                  title="No, keep typing"
                  onPress={() => setSuggestion(undefined)}
                  style={styles.secondaryButton}
                />
              </>
            ) : (
              <SubmitButton
                onPress={submitGuess}
                disabled={!imageReady || !input.trim()}
              />
            )}
          </>
        )}
      </View>

      {!finished && (guessError || lastAttempt) ? (
        <Text accessibilityLiveRegion="polite" style={styles.errorText}>
          {guessError || "Incorrect. Try again!"}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  header: {
    alignItems: "center",
    position: "relative",
    paddingTop: 12,
  },
  title: {
    color: COLORS.navy,
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
  },
  titlePill: {
    marginTop: 20,
    paddingHorizontal: 38,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    boxShadow: "0px 4px 5px rgba(0, 43, 101, 0.18)",
  },
  modeTitle: {
    color: COLORS.navy,
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  flagFrame: {
    marginTop: 30,
    borderWidth: 7,
    borderColor: COLORS.mint,
    borderRadius: 24,
    backgroundColor: COLORS.flagCover,
    overflow: "hidden",
  },
  flagArea: { width: "100%" },
  flagImage: { width: "100%", height: "100%" },
  flagLoader: { ...StyleSheet.absoluteFillObject },
  tileGrid: { ...StyleSheet.absoluteFillObject },
  tileRow: { flex: 1, flexDirection: "row" },
  tile: { flex: 1 },
  coveredTile: {
    backgroundColor: COLORS.flagCover,
    borderWidth: 1,
    borderColor: COLORS.tileBorder,
  },
  guessBar: {
    marginTop: 28,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  guessCount: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: "800",
  },
  guessDots: { flexDirection: "row", gap: 6 },
  guessDot: {
    width: 13,
    height: 13,
    borderRadius: 999,
    backgroundColor: COLORS.blue,
  },
  usedDot: { backgroundColor: COLORS.usedDot },
  answerPanel: {
    marginTop: 20,
    paddingHorizontal: 22,
    paddingVertical: 24,
    borderRadius: 26,
    backgroundColor: COLORS.mint,
    gap: 16,
  },
  input: {
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: COLORS.inputBorder,
    borderRadius: 999,
    backgroundColor: COLORS.input,
    color: COLORS.navy,
    fontSize: 16,
    boxShadow: "0px 3px 7px rgba(0, 43, 101, 0.12)",
  },
  inputFocused: {
    borderColor: COLORS.blue,
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 0px 0px 3px rgba(47, 128, 237, 0.16)",
  },
  button: {
    minWidth: 0,
    minHeight: 52,
    marginVertical: 0,
    backgroundColor: COLORS.blue,
  },
  secondaryButton: {
    minWidth: 0,
    minHeight: 52,
    marginVertical: 0,
    backgroundColor: COLORS.navy,
  },
  bodyText: {
    color: COLORS.navy,
    fontSize: 16,
    textAlign: "center",
  },
  resultText: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  errorText: {
    alignSelf: "center",
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    backgroundColor: COLORS.errorBackground,
    color: COLORS.errorText,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  loading: { marginTop: 30, gap: 12 },
});
