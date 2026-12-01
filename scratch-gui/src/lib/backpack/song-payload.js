// eslint-disable-next-line import/no-unresolved
import songThumbnail from '!base64-loader!./song-thumbnail.png';

const songPayload = song => {
    const assetDataUrl = song.asset.encodeDataURI();
    const assetDataFormat = song.dataFormat;
    const payload = {
        type: 'song',
        name: song.name,
        thumbnail: songThumbnail,
        // Params to be filled in below
        mime: '',
        body: ''
    };

    switch (assetDataFormat) {
    case 'wav':
        payload.mime = 'audio/x-wav';
        payload.body = assetDataUrl.replace('data:audio/x-wav;base64,', '');
        break;
    case 'mp3':
        payload.mime = 'audio/mp3';
        // TODO scratch-storage should be fixed so that encodeDataURI does not
        // always prepend the wave format header; Once that is fixed, the following
        // line will have to change.
        payload.body = assetDataUrl.replace('data:audio/x-wav;base64,', '');
        break;
    default:
        alert(`Cannot serialize for format: ${assetDataFormat}`); // eslint-disable-line
    }

    // Return a promise to make it consistent with other payload constructors like costume-payload
    return new Promise(resolve => resolve(payload));
};

export {
    songPayload as default,
    songThumbnail
};
