// Helper functions for the Discord Pew Pew bot

/**
 * Format a duration in milliseconds into a human-readable string (e.g., "3m 45s" or "12s")
 * @param {number} ms Duration in milliseconds
 * @returns {string} Formatted string
 */
function formatDuration(ms) {
  if (ms < 0) ms = 0;
  
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  const parts = [];
  
  if (days > 0) parts.push(`${days}d`);
  if (hours % 24 > 0) parts.push(`${hours % 24}h`);
  if (minutes % 60 > 0) parts.push(`${minutes % 60}m`);
  if (seconds % 60 > 0 || parts.length === 0) parts.push(`${seconds % 60}s`);

  return parts.join(' ');
}

/**
 * Get a random laser sound effect or zap text
 * @returns {string} E.g. "*PEW!*", "*ZAP!*"
 */
function getRandomLaserEffect() {
  const effects = [
    '💥 **PEW PEW!**',
    '⚡ **ZAP!**',
    '☄️ **KABOOM!**',
    '🔫 **PEW!**',
    '💥 **KRAKOW!**',
    '🔋 **BZZZT!**',
    '🚀 **SHWOOSH!**',
    '🔴 **LASER BLAST!**'
  ];
  return effects[Math.floor(Math.random() * effects.length)];
}

/**
 * Get a random flavor text for tag-back cooldown rejection
 * @returns {string}
 */
function getRandomCooldownText() {
  const texts = [
    'Your laser weapon is still overheating!',
    'System error: Tag-back protection active.',
    'No tag-backs allowed yet! Let them run!',
    'Your target has temporary immunity.',
    'Energy shields are still absorbing your target\'s tag!'
  ];
  return texts[Math.floor(Math.random() * texts.length)];
}

module.exports = {
  formatDuration,
  getRandomLaserEffect,
  getRandomCooldownText
};
