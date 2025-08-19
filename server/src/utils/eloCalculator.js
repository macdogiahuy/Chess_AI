// Utility function to calculate ELO rating changes after a game

/**
 * Calculate the new ELO ratings for both players after a game
 * @param {Number} whiteRating - Current rating of white player
 * @param {Number} blackRating - Current rating of black player
 * @param {String} result - 'white', 'black', or 'draw'
 * @returns {Object} New ratings for both players
 */
const calculateEloChange = (whiteRating, blackRating, result) => {
  // K-factor determines the maximum possible adjustment
  // For standard players, 32 is typical
  const K = 32;

  // Calculate expected scores based on ELO formula
  const whiteExpected =
    1 / (1 + Math.pow(10, (blackRating - whiteRating) / 400));
  const blackExpected =
    1 / (1 + Math.pow(10, (whiteRating - blackRating) / 400));

  // Actual scores based on game result
  let whiteActual, blackActual;

  if (result === 'white') {
    whiteActual = 1;
    blackActual = 0;
  } else if (result === 'black') {
    whiteActual = 0;
    blackActual = 1;
  } else {
    // draw
    whiteActual = 0.5;
    blackActual = 0.5;
  }

  // Calculate new ratings
  const whiteNewRating = Math.round(
    whiteRating + K * (whiteActual - whiteExpected),
  );
  const blackNewRating = Math.round(
    blackRating + K * (blackActual - blackExpected),
  );

  return {
    whiteNewRating,
    blackNewRating,
  };
};

module.exports = {
  calculateEloChange,
};
