const md5 = require('./md5');

const memoizedStrings = {};

const encodeBase64 = bytes => {
    if (typeof bytes.toBase64 === 'function') {
        return bytes.toBase64();
    }

    const chunkSize = 3 * 8192;
    let base64 = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        base64 += btoa(String.fromCharCode.apply(null, chunk));
    }
    return base64;
};

const getCacheKey = asset => `${asset.assetType.contentType}:${asset.assetId}`;

const memoizedToDataURI = asset => {
    const key = getCacheKey(asset);
    if (!Object.prototype.hasOwnProperty.call(memoizedStrings, key)) {
        memoizedStrings[key] = `data:${asset.assetType.contentType};base64,${encodeBase64(asset.data)}`;
    }
    return memoizedStrings[key];
};

const assetKeyCounts = {};

const finalizationRegistry = typeof FinalizationRegistry === 'function' ? new FinalizationRegistry(key => {
    const count = assetKeyCounts[key];
    if (count === 1) {
        // This was the last reference
        delete assetKeyCounts[key];
        delete memoizedStrings[key];
    } else {
        assetKeyCounts[key] = count - 1;
    }
}) : null;

const addFinalizationReference = finalizationRegistry ? asset => {
    const key = getCacheKey(asset);
    const count = assetKeyCounts[key] || 0;
    assetKeyCounts[key] = count + 1;
    finalizationRegistry.register(asset, key);
} : () => {};

class Asset {
    /**
     * Construct an Asset.
     * @param {AssetType} assetType - The type of this asset (sound, image, etc.)
     * @param {string} assetId - The ID of this asset.
     * @param {DataFormat} [dataFormat] - The format of the data (WAV, PNG, etc.); required iff `data` is present.
     * @param {Buffer} [data] - The in-memory data for this asset; optional.
     * @param {bool} [generateId] - Whether to create id from an md5 hash of data
     */
    constructor (assetType, assetId, dataFormat, data, generateId) {
        /** @type {AssetType} */
        this.assetType = assetType;

        /** @type {string} */
        this.assetId = assetId;

        this.setData(data, dataFormat || assetType.runtimeFormat, generateId);

        /** @type {Asset[]} */
        this.dependencies = [];

        addFinalizationReference(this);
    }

    setData (data, dataFormat, generateId) {
        if (data && !dataFormat) {
            throw new Error('Data provided without specifying its format');
        }

        /** @type {DataFormat} */
        this.dataFormat = dataFormat;

        /** @type {Buffer} */
        this.data = data;

        if (generateId) this.assetId = md5(data);

        // Mark as clean only if set is being called without generateId
        // If a new id is being generated, mark this asset as not clean
        this.clean = !generateId;
    }

    /**
     * @returns {string} - This asset's data, decoded as text.
     */
    decodeText () {
        const decoder = new TextDecoder();
        return decoder.decode(this.data);
    }

    /**
     * Same as `setData` but encodes text first.
     * @param {string} data - the text data to encode and store.
     * @param {DataFormat} dataFormat - the format of the data (DataFormat.SVG for example).
     * @param {bool} generateId - after setting data, set the id to an md5 of the data?
     */
    encodeTextData (data, dataFormat, generateId) {
        const encoder = new TextEncoder();
        this.setData(encoder.encode(data), dataFormat, generateId);
    }

    /**
     * @param {string} [contentType] - Optionally override the content type to be included in the data URI.
     * @returns {string} - A data URI representing the asset's data.
     */
    encodeDataURI (contentType) {
        if ((!contentType || contentType === this.assetType.contentType) && this.assetId) {
            return memoizedToDataURI(this);
        }
        contentType = contentType || this.assetType.contentType;
        return `data:${contentType};base64,${encodeBase64(this.data)}`;
    }
}

module.exports = Asset;
