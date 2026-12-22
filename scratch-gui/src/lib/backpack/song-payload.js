// eslint-disable-next-line import/no-unresolved
import songThumbnail from '!base64-loader!./song-thumbnail.png';
import {arrayBufferToBase64} from '../tw-base64-utils';

const songPayload = async song => {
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
    case 'json':
        if (!song.asset || !song.asset.data || !song.asset.data.length) {
            throw new Error('Song is missing its JSON data.');
        }
        payload.mime = 'application/json';
        payload.body = arrayBufferToBase64(song.asset.data);
        break;
    case 'wav':
        payload.mime = 'audio/x-wav';
        payload.body = song.asset.encodeDataURI().replace('data:audio/x-wav;base64,', '');
        break;
    case 'mp3':
        payload.mime = 'audio/mp3';
        // TODO scratch-storage should be fixed so that encodeDataURI does not
        // always prepend the wave format header; Once that is fixed, the following
        // line will have to change.
        payload.body = song.asset.encodeDataURI().replace('data:audio/x-wav;base64,', '');
        break;
    default:
        throw new Error(`Cannot serialize for format: ${assetDataFormat}`);
    }

    return payload;
};

export {
    songPayload as default,
    songThumbnail
};
