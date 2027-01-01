const {test} = require('node:test');
const assert = require('node:assert/strict');
const ScratchStorage = require('../../src/index');

test('Asset.encodeDataURI caches full data URI per assetType and assetId', t => {
    const storage = new ScratchStorage();
    const data = new TextEncoder().encode('hello world');
    const encode = typeof data.toBase64 === 'function' ?
        t.mock.method(data, 'toBase64') :
        t.mock.method(globalThis, 'btoa');
    const asset1 = new storage.Asset(
        storage.AssetType.ImageBitmap,
        'test-encode-uri-1',
        storage.DataFormat.PNG,
        data
    );
    const asset2 = new storage.Asset(
        storage.AssetType.ImageBitmap,
        'test-encode-uri-1',
        storage.DataFormat.PNG,
        data
    );
    const svgAsset = new storage.Asset(
        storage.AssetType.ImageVector,
        'test-encode-uri-1',
        storage.DataFormat.SVG,
        data
    );

    const uri1 = asset1.encodeDataURI();
    const uri2 = asset1.encodeDataURI();
    const uri3 = asset1.encodeDataURI(storage.AssetType.ImageBitmap.contentType);
    const uri4 = asset2.encodeDataURI();
    assert.strictEqual(uri1, 'data:image/png;base64,aGVsbG8gd29ybGQ=');
    assert.strictEqual(uri2, uri1);
    assert.strictEqual(uri3, uri1);
    assert.strictEqual(uri4, uri1);
    assert.strictEqual(encode.mock.callCount(), 1);

    // Same assetId with a different assetType does not collide
    const svgUri = svgAsset.encodeDataURI();
    assert.strictEqual(svgUri, 'data:image/svg+xml;base64,aGVsbG8gd29ybGQ=');
    assert.strictEqual(encode.mock.callCount(), 2);

    // Explicit custom contentType override still works
    assert.strictEqual(
        asset1.encodeDataURI('application/octet-stream'),
        'data:application/octet-stream;base64,aGVsbG8gd29ybGQ='
    );
});

test('Asset.encodeDataURI falls back to btoa across chunk boundaries', () => {
    const storage = new ScratchStorage();
    const data = Uint8Array.from({length: 32767}, (_, i) => i);
    data.toBase64 = undefined;
    const asset = new storage.Asset(storage.AssetType.ImageBitmap, null, storage.DataFormat.PNG, data);
    assert.strictEqual(asset.encodeDataURI(), `data:image/png;base64,${Buffer.from(data).toString('base64')}`);
});

test('Asset.encodeDataURI updates when setData generates a new assetId', () => {
    const storage = new ScratchStorage();
    const asset = new storage.Asset(
        storage.AssetType.ImageVector,
        null,
        storage.DataFormat.SVG,
        new TextEncoder().encode('<svg/>'),
        true
    );

    const firstUri = asset.encodeDataURI();
    assert.strictEqual(firstUri, 'data:image/svg+xml;base64,PHN2Zy8+');

    asset.encodeTextData('<svg><rect/></svg>', storage.DataFormat.SVG, true);
    const secondUri = asset.encodeDataURI();
    assert.strictEqual(secondUri, 'data:image/svg+xml;base64,PHN2Zz48cmVjdC8+PC9zdmc+');
    assert.notStrictEqual(secondUri, firstUri);
});

test('Asset.encodeDataURI does not collide when assetId is missing', () => {
    const storage = new ScratchStorage();
    const assetA = new storage.Asset(
        storage.AssetType.ImageBitmap,
        null,
        storage.DataFormat.PNG,
        new TextEncoder().encode('aaa')
    );
    const assetB = new storage.Asset(
        storage.AssetType.ImageBitmap,
        null,
        storage.DataFormat.PNG,
        new TextEncoder().encode('bbb')
    );

    assert.strictEqual(assetA.encodeDataURI(), 'data:image/png;base64,YWFh');
    assert.strictEqual(assetB.encodeDataURI(), 'data:image/png;base64,YmJi');
});
