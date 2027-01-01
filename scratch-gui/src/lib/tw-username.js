const generateRandomUsername = () => {
    const DIGITS = 4;
    // Generate a cryptographically secure random number in [0, 10^DIGITS)
    let max = 10 ** DIGITS;
    let randomNumber;
    const crypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
    if (crypto && crypto.getRandomValues) {
        // Get a random 32-bit value and reduce modulo max for unbiased range
        let randArr = new Uint32Array(1);
        crypto.getRandomValues(randArr);
        randomNumber = randArr[0] % max;
    } else {
        // Fallback to Math.random (not secure - but not recommended)
        randomNumber = Math.floor(Math.random() * max);
    }
    const randomId = randomNumber.toString().padStart(DIGITS, '0');
    const randomUsername = `player${randomId}`;
    return randomUsername;
};

export {
    generateRandomUsername
};
