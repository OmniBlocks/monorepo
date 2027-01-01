// Legacy export format because this is used by some build-time scripts stuck in the past.
module.exports = {
    APP_NAME: 'OmniBlocks', // the name of the mod
    APP_VERSION: process.env.APP_VERSION || 'v0.6.0-alpha',
    FULL_VERSION: process.env.FULL_VERSION || 'Unknown Build'
};
